"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  applications,
  auditLogs,
  donations,
  escrowPayments,
  listings,
  messages,
  profiles,
  vetDocuments,
  vetVouchers,
  type Profile,
} from "@/db/schema";
import { SESSION_COOKIE, getSessionProfile } from "@/lib/session";
import type { ActionResult } from "@/lib/types";
import {
  DOC_TYPES,
  ENERGIES,
  HOME_TYPES,
  PLATFORM_FEE_RATE,
  PROVINCES,
  SEXES,
  SIZES,
  VET_PRACTICES,
} from "@/lib/constants";
import { bookEscrowPayment, signPaymentPayload } from "@/lib/payments";

const MIN_PRICE_CENTS = 25_000; // R250
const MAX_PRICE_CENTS = 2_500_000; // R25 000

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const num = (fd: FormData, key: string) => Number.parseInt(String(fd.get(key) ?? ""), 10);
const bool = (fd: FormData, key: string) =>
  fd.get(key) === "on" || fd.get(key) === "true" || fd.get(key) === "yes";

function refresh() {
  revalidatePath("/", "layout");
}

async function writeLog(
  actor: Profile,
  action: string,
  entityType: string,
  entityId: number,
  note?: string,
) {
  await db.insert(auditLogs).values({
    actorId: actor.id,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    note: note ?? null,
  });
}

async function notify(
  applicationId: number,
  body: string,
  recipients: Array<"admin" | "rehomer" | "adopter">,
) {
  if (!recipients.length) return;
  await db.insert(messages).values(
    recipients.map((recipientRole) => ({
      applicationId,
      senderId: null,
      senderRole: "admin" as const,
      recipientRole,
      body,
      isSystem: true,
    })),
  );
}

function voucherCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `PLF-VET-${code}`;
}

/* ------------------------------------------------------------------ auth */

export async function signInAction(formData: FormData): Promise<ActionResult> {
  const id = num(formData, "profileId");
  if (!Number.isFinite(id)) return { ok: false, error: "Choose a demo account to continue." };
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
  if (!profile) return { ok: false, error: "That demo account no longer exists." };

  const store = await cookies();
  store.set(SESSION_COOKIE, String(profile.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  refresh();
  return { ok: true, message: `Signed in as ${profile.fullName} (${profile.role}).` };
}

export async function signOutAction(): Promise<ActionResult> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  refresh();
  return { ok: true, message: "Signed out." };
}

/* --------------------------------------------------------------- listings */

export async function createListingAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in as a rehomer first." };
  if (me.role !== "rehomer") return { ok: false, error: "Only rehomer accounts can list a dog." };

  const name = text(formData, "name");
  const breed = text(formData, "breed");
  const sex = text(formData, "sex");
  const ageMonths = num(formData, "ageMonths");
  const size = text(formData, "size");
  const energy = text(formData, "energy") || "medium";
  const city = text(formData, "city");
  const province = text(formData, "province");
  const priceRand = Number.parseFloat(String(formData.get("price") ?? "").replace(",", "."));
  const description = text(formData, "description");

  if (name.length < 2) return { ok: false, error: "Please give the dog a name." };
  if (breed.length < 2) return { ok: false, error: "Please add the breed or mix." };
  if (!SEXES.some((s) => s.value === sex)) return { ok: false, error: "Choose the dog's sex." };
  if (!SIZES.some((s) => s.value === size)) return { ok: false, error: "Choose a size." };
  if (!ENERGIES.some((s) => s.value === energy)) return { ok: false, error: "Choose an energy level." };
  if (!PROVINCES.includes(province as (typeof PROVINCES)[number]))
    return { ok: false, error: "Choose a South African province." };
  if (!Number.isFinite(ageMonths) || ageMonths < 1 || ageMonths > 240)
    return { ok: false, error: "Age must be between 1 and 240 months." };
  if (!Number.isFinite(priceRand) || priceRand * 100 < MIN_PRICE_CENTS || priceRand * 100 > MAX_PRICE_CENTS)
    return { ok: false, error: "Adoption price must be between R250 and R25 000." };
  if (city.length < 2) return { ok: false, error: "Please add the town or city." };
  if (description.length < 40)
    return { ok: false, error: "Tell adopters a bit more (at least 40 characters)." };

  const [created] = await db
    .insert(listings)
    .values({
      rehomerId: me.id,
      name,
      breed,
      sex: sex as "male" | "female",
      ageMonths,
      size: size as "small" | "medium" | "large" | "giant",
      energy: energy as "low" | "medium" | "high",
      description,
      imageUrl: text(formData, "imageUrl") || null,
      city,
      province,
      priceCents: Math.round(priceRand * 100),
      vaccinated: bool(formData, "vaccinated"),
      sterilised: bool(formData, "sterilised"),
      microchip: text(formData, "microchip") || null,
      goodWithKids: bool(formData, "goodWithKids"),
      goodWithDogs: bool(formData, "goodWithDogs"),
      status: "pending_review",
    })
    .returning();

  await writeLog(me, "listing_created", "listing", created.id, `${created.name} submitted for PLF review.`);
  refresh();
  return { ok: true, message: `${created.name} was submitted for PLF review.` };
}

export async function withdrawListingAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in first." };
  const id = num(formData, "listingId");
  const [listing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };
  if (me.role !== "admin" && listing.rehomerId !== me.id)
    return { ok: false, error: "You can only withdraw your own listings." };
  if (listing.status === "adopted") return { ok: false, error: "This dog has already been adopted." };

  await db
    .update(listings)
    .set({ status: "withdrawn", reviewedAt: new Date() })
    .where(eq(listings.id, id));
  await db
    .update(applications)
    .set({ status: "cancelled" })
    .where(
      and(eq(applications.listingId, id), inArray(applications.status, ["submitted", "under_review", "approved"])),
    );
  await writeLog(me, "listing_withdrawn", "listing", id, `${listing.name} withdrawn from the catalogue.`);
  refresh();
  return { ok: true, message: `${listing.name} was withdrawn.` };
}

/* ----------------------------------------------------------- applications */

export async function submitApplicationAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in as an adopter to apply." };
  if (me.role !== "adopter") return { ok: false, error: "Only adopter accounts can submit applications." };

  const listingId = num(formData, "listingId");
  const homeType = text(formData, "homeType");
  const message = text(formData, "message");
  const experienceYears = num(formData, "experienceYears");

  if (!HOME_TYPES.includes(homeType as (typeof HOME_TYPES)[number]))
    return { ok: false, error: "Please choose your home type." };
  if (message.length < 40)
    return { ok: false, error: "Please tell PLF and the rehomer more about your home (at least 40 characters)." };
  if (!Number.isFinite(experienceYears) || experienceYears < 0)
    return { ok: false, error: "Years of dog experience looks invalid." };
  if (!bool(formData, "acceptEscrow"))
    return { ok: false, error: "Please accept the escrow-protected process to continue." };

  const [listing] = await db.select().from(listings).where(eq(listings.id, listingId)).limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };
  if (listing.status !== "live") return { ok: false, error: "This dog is not available for adoption right now." };
  if (listing.rehomerId === me.id) return { ok: false, error: "You cannot apply for your own listing." };

  const [existing] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.listingId, listingId), eq(applications.adopterId, me.id)))
    .limit(1);
  if (existing && existing.status !== "declined" && existing.status !== "cancelled")
    return { ok: false, error: "You already have an application in progress for this dog." };

  const [created] = await db
    .insert(applications)
    .values({
      listingId,
      adopterId: me.id,
      homeType,
      hasYard: bool(formData, "hasYard"),
      hasChildren: bool(formData, "hasChildren"),
      hasOtherPets: bool(formData, "hasOtherPets"),
      experienceYears,
      message,
      status: "submitted",
    })
    .returning();

  await writeLog(me, "application_submitted", "application", created.id, `Application for ${listing.name}.`);
  await notify(created.id, `A new application for ${listing.name} is waiting for PLF review.`, ["admin"]);
  refresh();
  return { ok: true, message: `Application submitted. PLF will review it and contact you here.` };
}

export async function withdrawApplicationAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in first." };
  const id = num(formData, "applicationId");
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  if (me.role !== "admin" && application.adopterId !== me.id)
    return { ok: false, error: "This is not your application." };
  if (!["submitted", "under_review", "approved"].includes(application.status))
    return { ok: false, error: "This application is too far along to withdraw – ask PLF to assist." };

  await db.update(applications).set({ status: "cancelled" }).where(eq(applications.id, id));
  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, id))
    .limit(1);
  if (escrow && escrow.status === "awaiting_payment") {
    await db.update(escrowPayments).set({ status: "refunded" }).where(eq(escrowPayments.id, escrow.id));
  }
  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  if (listing && listing.status === "reserved") {
    await db.update(listings).set({ status: "live" }).where(eq(listings.id, listing.id));
  }
  await writeLog(me, "application_withdrawn", "application", id);
  refresh();
  return { ok: true, message: "Application withdrawn." };
}

/* --------------------------------------------------------------- payments */

/** Sandbox "pay now": signs the payload exactly like the gateway would, then books it. */
export async function payEscrowAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in first." };
  const applicationId = num(formData, "applicationId");
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, applicationId))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  if (me.role !== "admin" && application.adopterId !== me.id)
    return { ok: false, error: "Only the adopter on this application can pay the deposit." };
  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, applicationId))
    .limit(1);
  if (!escrow) return { ok: false, error: "No escrow instruction has been issued yet." };

  const reference = `PF-${Date.now().toString(36).toUpperCase()}`;
  const result = await bookEscrowPayment({
    applicationId,
    amountCents: escrow.amountCents,
    reference,
    signature: signPaymentPayload({ applicationId, amountCents: escrow.amountCents, reference }),
  });
  if (result.ok) await writeLog(me, "escrow_paid", "application", applicationId, `Reference ${reference}`);
  refresh();
  return result;
}

/* ------------------------------------------------------------ admin: listings */

async function admin() {
  const me = await getSessionProfile();
  if (!me) throw new Error("Please sign in as a PLF admin.");
  if (me.role !== "admin") throw new Error("Admin access only.");
  return me;
}

export async function adminApproveListingAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "listingId");
  const note = text(formData, "note");
  const [listing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };

  await db
    .update(listings)
    .set({ status: "live", adminNote: note || null, reviewedAt: new Date() })
    .where(eq(listings.id, id));
  await writeLog(me, "listing_approved", "listing", id, note || `${listing.name} approved and published.`);
  refresh();
  return { ok: true, message: `${listing.name} is now live in the catalogue.` };
}

export async function adminRejectListingAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "listingId");
  const note = text(formData, "note");
  if (!note) return { ok: false, error: "Add a reason so the rehomer knows what to fix." };
  const [listing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };

  await db
    .update(listings)
    .set({ status: "rejected", adminNote: note, reviewedAt: new Date() })
    .where(eq(listings.id, id));
  await writeLog(me, "listing_rejected", "listing", id, note);
  refresh();
  return { ok: true, message: `${listing.name} was not approved.` };
}

/* ------------------------------------------------------- admin: applications */

export async function adminStartReviewAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  await db.update(applications).set({ status: "under_review" }).where(eq(applications.id, id));
  await writeLog(me, "application_review_started", "application", id);
  await notify(id, "PLF has started reviewing your application.", ["adopter", "rehomer"]);
  refresh();
  return { ok: true, message: "Application moved to review." };
}

export async function adminApproveApplicationAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  const note = text(formData, "note");
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  if (!["submitted", "under_review"].includes(application.status))
    return { ok: false, error: "This application has already been decided." };

  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };

  const amountCents = listing.priceCents;
  const feeCents = Math.round(amountCents * PLATFORM_FEE_RATE);
  const payoutCents = amountCents - feeCents;
  const practice = VET_PRACTICES[(listing.id + application.id) % VET_PRACTICES.length];

  await db.insert(escrowPayments).values({
    applicationId: application.id,
    listingId: listing.id,
    adopterId: application.adopterId,
    rehomerId: listing.rehomerId,
    amountCents,
    feeCents,
    payoutCents,
    status: "awaiting_payment",
  });

  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await db.insert(vetVouchers).values({
    applicationId: application.id,
    listingId: listing.id,
    code: voucherCode(),
    vetPractice: practice.name,
    vetSuburb: practice.suburb,
    covers: "Pre-handover veterinary clearance, sterilisation check and 5-in-1 vaccination",
    status: "issued",
    expiresAt: expires,
  });

  await db
    .update(applications)
    .set({ status: "approved", adminNote: note || null, decidedAt: new Date() })
    .where(eq(applications.id, application.id));

  await db.update(listings).set({ status: "reserved" }).where(eq(listings.id, listing.id));

  const others = await db
    .select()
    .from(applications)
    .where(
      and(
        eq(applications.listingId, listing.id),
        ne(applications.id, application.id),
        inArray(applications.status, ["submitted", "under_review"]),
      ),
    );
  for (const other of others) {
    await db
      .update(applications)
      .set({ status: "declined", adminNote: "Another adopter was approved for this dog.", decidedAt: new Date() })
      .where(eq(applications.id, other.id));
    await notify(
      other.id,
      `PLF approved another home for ${listing.name}. We will keep your profile on file for similar dogs.`,
      ["adopter"],
    );
  }

  await writeLog(me, "application_approved", "application", application.id, note || undefined);
  await notify(
    application.id,
    `Your application for ${listing.name} was approved. Pay the escrow deposit of R ${(amountCents / 100).toFixed(2)} to secure the adoption – PLF holds the funds until handover is complete.`,
    ["adopter"],
  );
  await notify(
    application.id,
    `PLF approved a home for ${listing.name}. Once the adopter pays, you will receive a vet voucher for the pre-handover clearance.`,
    ["rehomer"],
  );
  refresh();
  return { ok: true, message: `Application approved – escrow instruction and vet voucher issued.` };
}

export async function adminDeclineApplicationAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  const note = text(formData, "note");
  if (!note) return { ok: false, error: "Add a short reason for declining." };
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };

  await db
    .update(applications)
    .set({ status: "declined", adminNote: note, decidedAt: new Date() })
    .where(eq(applications.id, id));
  await writeLog(me, "application_declined", "application", id, note);
  await notify(id, `PLF was unable to approve this application. ${note}`, ["adopter", "rehomer"]);
  refresh();
  return { ok: true, message: "Application declined." };
}

/* ------------------------------------------------------- admin: vet clearance */

export async function adminScheduleHandoverAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  const note = text(formData, "note");
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  if (!["docs_pending", "handover_scheduled", "paid"].includes(application.status))
    return { ok: false, error: "Vet clearance must be completed before handover is scheduled." };

  await db.update(applications).set({ status: "handover_scheduled", adminNote: note || null }).where(eq(applications.id, id));
  await writeLog(me, "handover_scheduled", "application", id, note || undefined);
  await notify(
    id,
    note || "PLF is coordinating the handover. Please keep an eye on this thread for the confirmed date and venue.",
    ["adopter", "rehomer"],
  );
  refresh();
  return { ok: true, message: "Handover scheduled – both parties notified." };
}

export async function adminVerifyDocumentAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const documentId = num(formData, "documentId");
  const decision = text(formData, "decision") === "verified" ? "verified" : "rejected";
  const note = text(formData, "note");

  const [doc] = await db
    .select()
    .from(vetDocuments)
    .where(eq(vetDocuments.id, documentId))
    .limit(1);
  if (!doc) return { ok: false, error: "Document not found." };

  await db
    .update(vetDocuments)
    .set({
      status: decision,
      reviewerNote: note || null,
      reviewedById: me.id,
      reviewedAt: new Date(),
    })
    .where(eq(vetDocuments.id, documentId));

  const allDocs = await db
    .select()
    .from(vetDocuments)
    .where(eq(vetDocuments.applicationId, doc.applicationId));
  const outstanding = allDocs.filter((d) => d.status !== "verified");

  if (decision === "verified" && outstanding.length === 0) {
    await db
      .update(applications)
      .set({ status: "handover_scheduled" })
      .where(eq(applications.id, doc.applicationId));
    await writeLog(me, "documents_verified", "application", doc.applicationId, "All vet clearance documents verified. Handover ready to be scheduled.");
    await notify(
      doc.applicationId,
      "PLF verified the full vet clearance pack. The handover can now be arranged.",
      ["adopter", "rehomer"],
    );
  } else {
    await writeLog(
      me,
      decision === "verified" ? "document_verified" : "document_rejected",
      "document",
      documentId,
      note || undefined,
    );
    if (decision === "rejected") {
      await notify(
        doc.applicationId,
        `PLF could not verify "${doc.title}". ${note || "Please upload a clearer or correct document."}`,
        ["rehomer"],
      );
    }
  }
  refresh();
  return { ok: true, message: decision === "verified" ? "Document verified." : "Document rejected." };
}

export async function adminCompleteHandoverAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  const note = text(formData, "note");
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  if (application.status !== "handover_scheduled")
    return { ok: false, error: "Verify the vet clearance pack and schedule the handover first." };

  const docs = await db.select().from(vetDocuments).where(eq(vetDocuments.applicationId, id));
  if (!docs.length || docs.some((d) => d.status !== "verified"))
    return { ok: false, error: "Every vet document must be verified before funds are released." };

  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, id))
    .limit(1);
  if (!escrow || escrow.status !== "held")
    return { ok: false, error: "No held escrow payment found for this application." };

  const now = new Date();
  await db
    .update(escrowPayments)
    .set({ status: "released", releasedAt: now })
    .where(and(eq(escrowPayments.id, escrow.id), eq(escrowPayments.status, "held")));
  await db.update(applications).set({ status: "completed" }).where(eq(applications.id, id));
  await db.update(listings).set({ status: "adopted" }).where(eq(listings.id, application.listingId));
  await db
    .update(vetVouchers)
    .set({ status: "redeemed", redeemedAt: now })
    .where(eq(vetVouchers.applicationId, id));

  await writeLog(
    me,
    "handover_completed",
    "application",
    id,
    `Escrow released to rehomer (payout R ${(escrow.payoutCents / 100).toFixed(2)}). ${note}`.trim(),
  );
  await notify(
    id,
    `Handover confirmed by PLF. R ${(escrow.payoutCents / 100).toFixed(2)} was released to the rehomer and the adoption is complete.`,
    ["rehomer", "adopter"],
  );
  refresh();
  return { ok: true, message: "Handover completed – escrow released to the rehomer." };
}

export async function adminRefundEscrowAction(formData: FormData): Promise<ActionResult> {
  let me: Profile;
  try {
    me = await admin();
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
  const id = num(formData, "applicationId");
  const note = text(formData, "note");
  if (!note) return { ok: false, error: "Add a reason for the refund." };
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };

  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, id))
    .limit(1);
  if (!escrow) return { ok: false, error: "No escrow payment exists for this application." };
  if (escrow.status === "released") return { ok: false, error: "Funds were already released." };

  await db
    .update(escrowPayments)
    .set({ status: "refunded" })
    .where(and(eq(escrowPayments.id, escrow.id), ne(escrowPayments.status, "released")));
  await db.update(applications).set({ status: "cancelled", adminNote: note }).where(eq(applications.id, id));
  await db
    .update(listings)
    .set({ status: "live" })
    .where(and(eq(listings.id, application.listingId), eq(listings.status, "reserved")));
  await writeLog(me, "escrow_refunded", "application", id, note);
  await notify(id, `PLF refunded the escrow deposit. Reason: ${note}`, ["adopter", "rehomer"]);
  refresh();
  return { ok: true, message: "Deposit refunded and application cancelled." };
}

/* ------------------------------------------------------------- rehomer tasks */

export async function uploadVetDocumentAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in first." };
  if (me.role !== "rehomer") return { ok: false, error: "Only the rehomer uploads vet clearance documents." };

  const applicationId = num(formData, "applicationId");
  const documentType = text(formData, "documentType");
  const fileName = text(formData, "fileName");

  if (!DOC_TYPES.some((d) => d.value === documentType))
    return { ok: false, error: "Choose the document type." };
  if (!fileName) return { ok: false, error: "Add the file name of the scanned document." };

  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, applicationId))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };
  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  if (!listing || listing.rehomerId !== me.id)
    return { ok: false, error: "This adoption is not linked to one of your listings." };
  if (!["paid", "docs_pending", "handover_scheduled"].includes(application.status))
    return { ok: false, error: "The vet clearance pack can only be uploaded once the deposit is in escrow." };

  const [created] = await db
    .insert(vetDocuments)
    .values({
      applicationId,
      uploadedById: me.id,
      documentType,
      title: DOC_TYPES.find((d) => d.value === documentType)?.label ?? documentType,
      fileName,
      status: "uploaded",
    })
    .returning();

  if (application.status === "paid") {
    await db.update(applications).set({ status: "docs_pending" }).where(eq(applications.id, applicationId));
    await db
      .update(vetVouchers)
      .set({ status: "redeemed", redeemedAt: new Date() })
      .where(eq(vetVouchers.applicationId, applicationId));
  }

  await writeLog(me, "document_uploaded", "document", created.id, `${created.title} (${fileName})`);
  await notify(applicationId, `The rehomer uploaded "${created.title}" for PLF verification.`, ["admin"]);
  refresh();
  return { ok: true, message: `${created.title} uploaded – PLF will verify it shortly.` };
}

/* ---------------------------------------------------------------- messages */

export async function sendMessageAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();
  if (!me) return { ok: false, error: "Please sign in first." };
  const applicationId = num(formData, "applicationId");
  const body = text(formData, "body");
  if (body.length < 3) return { ok: false, error: "Write a short message first." };

  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, applicationId))
    .limit(1);
  if (!application) return { ok: false, error: "Application not found." };

  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  if (!listing) return { ok: false, error: "Listing not found." };

  const isAdopter = application.adopterId === me.id;
  const isRehomer = listing.rehomerId === me.id;
  if (!isAdopter && !isRehomer && me.role !== "admin")
    return { ok: false, error: "You are not part of this adoption case." };

  const requested = text(formData, "recipientRole");
  let recipientRole: "admin" | "rehomer" | "adopter" = "admin";
  if (me.role === "admin") {
    recipientRole = requested === "rehomer" || requested === "adopter" ? requested : "admin";
  }

  await db.insert(messages).values({
    applicationId,
    senderId: me.id,
    senderRole: me.role,
    recipientRole,
    body,
  });
  refresh();
  return { ok: true, message: "Message sent – PLF routes it to the right party." };
}

/* ---------------------------------------------------------------- donations */

export async function createDonationAction(formData: FormData): Promise<ActionResult> {
  const me = await getSessionProfile();

  const rawAmount = String(formData.get("amount") ?? "").replace(",", ".").trim();
  const amountRand = Number.parseFloat(rawAmount);
  if (!Number.isFinite(amountRand) || amountRand < 20 || amountRand > 100_000) {
    return { ok: false, error: "Please enter a valid donation amount between R20 and R100 000." };
  }

  const amountCents = Math.round(amountRand * 100);
  const fundAllocation = text(formData, "fundAllocation") || "vet_care";
  const listingId = num(formData, "listingId");
  const validListingId = Number.isFinite(listingId) && listingId > 0 ? listingId : null;

  const isAnonymous = bool(formData, "isAnonymous");
  let donorName = text(formData, "donorName");
  let donorEmail = text(formData, "donorEmail");
  const message = text(formData, "message") || null;

  if (me) {
    if (!donorName) donorName = me.fullName;
    if (!donorEmail) donorEmail = me.email;
  }

  if (isAnonymous) {
    donorName = "Anonymous Supporter";
  } else if (!donorName || donorName.length < 2) {
    donorName = "Kind Supporter";
  }

  const provider = text(formData, "paymentMethod") || "PayFast Instant EFT (sandbox)";
  const reference = `DON-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [created] = await db
    .insert(donations)
    .values({
      donorId: me?.id ?? null,
      donorName,
      donorEmail: donorEmail || null,
      amountCents,
      fundAllocation,
      listingId: validListingId,
      message,
      isAnonymous,
      status: "completed",
      provider,
      providerReference: reference,
    })
    .returning();

  if (me) {
    await writeLog(
      me,
      "donation_made",
      "donation",
      created.id,
      `R ${(amountCents / 100).toFixed(2)} donated to ${fundAllocation} (Ref: ${reference})`,
    );
  }

  refresh();
  return {
    ok: true,
    message: `Thank you for your generous gift of R ${(amountCents / 100).toFixed(2)}! Reference: ${reference}. Your contribution is immediately allocated to our vet clearance and rescue work.`,
  };
}
