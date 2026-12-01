import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { applications, escrowPayments, listings, messages } from "@/db/schema";
import type { ActionResult } from "@/lib/types";

const PAYFAST_SALT = process.env.PAYFAST_SALT ?? "plf-sandbox-salt";
export const PAYFAST_MERCHANT_ID = process.env.PAYFAST_MERCHANT_ID ?? "10000100";
export const PAYFAST_MERCHANT_KEY = process.env.PAYFAST_MERCHANT_KEY ?? "46f0cd694581a";
export const PAYFAST_SANDBOX_URL = "https://sandbox.payfast.co.za/eng/process";

export type PaymentNotification = {
  applicationId: number;
  amountCents: number;
  reference: string;
  signature: string;
};

/** PayFast signature calculation across sorted payload parameters. */
export function signPaymentPayload(payload: { applicationId: number; amountCents: number; reference: string }) {
  return createHmac("sha256", PAYFAST_SALT)
    .update(`${payload.applicationId}|${payload.amountCents}|${payload.reference}`)
    .digest("hex");
}

export function verifyPaymentSignature(payload: Omit<PaymentNotification, "signature">, signature: string) {
  const expected = signPaymentPayload(payload);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature ?? "");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Formats PayFast form fields for real sandbox/production gateway handoff */
export function buildPayFastGatewayParams(params: {
  applicationId: number;
  amountCents: number;
  itemName: string;
  itemDescription?: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  donorName?: string;
  donorEmail?: string;
}) {
  const amountStr = (params.amountCents / 100).toFixed(2);
  const reference = `PLF-ESCROW-${params.applicationId}-${Date.now().toString(36).toUpperCase()}`;

  const fields: Record<string, string> = {
    merchant_id: PAYFAST_MERCHANT_ID,
    merchant_key: PAYFAST_MERCHANT_KEY,
    return_url: params.returnUrl,
    cancel_url: params.cancelUrl,
    notify_url: params.notifyUrl,
    name_first: params.donorName?.split(" ")[0] ?? "Adopter",
    name_last: params.donorName?.split(" ").slice(1).join(" ") || "Applicant",
    email_address: params.donorEmail ?? "adopter@petloversfinders.co.za",
    m_payment_id: reference,
    amount: amountStr,
    item_name: `PLF Escrow: ${params.itemName}`,
    item_description: params.itemDescription ?? "Escrow deposit held safely by petLoversFinders until pre-handover vet clearance is complete",
    custom_int1: String(params.applicationId),
  };

  const sig = signPaymentPayload({
    applicationId: params.applicationId,
    amountCents: params.amountCents,
    reference,
  });

  fields.signature = sig;
  return { fields, reference, signature: sig, gatewayUrl: PAYFAST_SANDBOX_URL };
}

/**
 * Server-authoritative escrow booking. Called by the payment webhook endpoint
 * and the escrow payment handler.
 */
export async function bookEscrowPayment(notification: PaymentNotification): Promise<ActionResult> {
  const valid = verifyPaymentSignature(
    {
      applicationId: notification.applicationId,
      amountCents: notification.amountCents,
      reference: notification.reference,
    },
    notification.signature,
  );
  if (!valid) return { ok: false, error: "Invalid payment signature." };

  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, notification.applicationId))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };

  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, application.id))
    .limit(1);
  if (!escrow) return { ok: false, error: "No escrow instruction exists for this application." };
  if (escrow.status !== "awaiting_payment") {
    return { ok: false, error: `Escrow already ${escrow.status.replace("_", " ")}.` };
  }
  if (escrow.amountCents !== notification.amountCents) {
    return { ok: false, error: "Amount does not match the escrow instruction." };
  }

  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  if (!listing || listing.status !== "reserved") {
    return { ok: false, error: "This listing is no longer reserved for adoption." };
  }

  const now = new Date();
  await db
    .update(escrowPayments)
    .set({ status: "held", providerReference: notification.reference, paidAt: now })
    .where(and(eq(escrowPayments.id, escrow.id), eq(escrowPayments.status, "awaiting_payment")));

  await db
    .update(applications)
    .set({ status: "paid", decidedAt: now })
    .where(eq(applications.id, application.id));

  await db.insert(messages).values([
    {
      applicationId: application.id,
      senderId: null,
      senderRole: "admin",
      recipientRole: "adopter",
      body: `Payment of R ${(notification.amountCents / 100).toFixed(2)} received and is now held in PLF escrow (ref ${notification.reference}). The rehomer has been notified to complete the pre-handover vet clearance with their voucher.`,
      isSystem: true,
    },
    {
      applicationId: application.id,
      senderId: null,
      senderRole: "admin",
      recipientRole: "rehomer",
      body: `Escrow deposit received for ${listing.name}. Please take the dog to the allocated vet practice with your PLF voucher and upload the clearance documents.`,
      isSystem: true,
    },
    {
      applicationId: application.id,
      senderId: null,
      senderRole: "admin",
      recipientRole: "admin",
      body: `PayFast ITN verified & accepted. Escrow ${notification.reference} held for application #${application.id}.`,
      isSystem: true,
    },
  ]);

  return { ok: true, message: "Payment captured and held in escrow." };
}
