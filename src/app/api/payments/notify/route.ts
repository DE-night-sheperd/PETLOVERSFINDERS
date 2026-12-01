import { NextResponse } from "next/server";
import { bookEscrowPayment, verifyPaymentSignature } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * PayFast / Ozow-compatible Instant Transaction Notification (ITN) webhook endpoint.
 *
 * Accepts both URL-encoded form submissions from PayFast servers and JSON requests.
 * Checks signature, validates payment amount, and atomically books funds into escrow.
 */
export async function POST(request: Request) {
  let applicationId: number | undefined;
  let amountCents: number | undefined;
  let reference: string | undefined;
  let signature: string | undefined;

  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const customInt = formData.get("custom_int1") ?? formData.get("applicationId");
    if (customInt) {
      applicationId = Number.parseInt(String(customInt), 10);
    }
    const amountGross = formData.get("amount_gross") ?? formData.get("amount");
    if (amountGross) {
      amountCents = Math.round(Number.parseFloat(String(amountGross)) * 100);
    }
    reference = String(formData.get("m_payment_id") ?? formData.get("pf_payment_id") ?? formData.get("reference") ?? "");
    signature = String(formData.get("signature") ?? "");
  } else {
    try {
      const json = await request.json();
      applicationId = typeof json.applicationId === "number" ? json.applicationId : Number.parseInt(json.applicationId, 10);
      if (typeof json.amountCents === "number") {
        amountCents = json.amountCents;
      } else if (json.amount) {
        amountCents = Math.round(Number.parseFloat(String(json.amount)) * 100);
      }
      reference = json.reference ?? json.m_payment_id;
      signature = json.signature;
    } catch {
      return new NextResponse("Failed to parse request body", { status: 400 });
    }
  }

  if (
    typeof applicationId !== "number" ||
    !Number.isFinite(applicationId) ||
    typeof amountCents !== "number" ||
    !Number.isFinite(amountCents) ||
    !reference ||
    !signature
  ) {
    return new NextResponse("Missing required payment payload fields", { status: 400 });
  }

  if (
    !verifyPaymentSignature(
      { applicationId, amountCents, reference },
      signature,
    )
  ) {
    return new NextResponse("Invalid gateway signature", { status: 401 });
  }

  const result = await bookEscrowPayment({
    applicationId,
    amountCents,
    reference,
    signature,
  });

  if (!result.ok) {
    return NextResponse.json({ status: "Failed", reason: result.error }, { status: 409 });
  }

  // PayFast standard acceptance response is "Valid" HTTP 200
  return new NextResponse("Valid", { status: 200, headers: { "Content-Type": "text/plain" } });
}
