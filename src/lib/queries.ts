import { and, asc, count, desc, eq, ilike, inArray, lte, or, sql, sum } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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
  type Application,
  type AuditLog,
  type Donation,
  type EscrowPayment,
  type Listing,
  type Message,
  type Profile,
  type VetDocument,
  type VetVoucher,
} from "@/db/schema";
import type { PublicRehomer } from "@/lib/types";

export type CatalogFilters = {
  q?: string;
  province?: string;
  size?: string;
  sex?: string;
  age?: string;
  maxPrice?: number;
  vaccinated?: boolean;
  sterilised?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "age_asc";
};

export type ListingCard = Listing & { rehomer: PublicRehomer };

function toPublicRehomer(p: Profile): PublicRehomer {
  return {
    id: p.id,
    fullName: p.fullName,
    city: p.city,
    province: p.province,
    verified: p.verified,
  };
}

export async function searchListings(filters: CatalogFilters = {}): Promise<ListingCard[]> {
  const conditions = [eq(listings.status, "live")];

  if (filters.q) {
    const term = `%${filters.q}%`;
    const match = or(ilike(listings.name, term), ilike(listings.breed, term), ilike(listings.city, term));
    if (match) conditions.push(match);
  }
  if (filters.province) conditions.push(eq(listings.province, filters.province));
  if (filters.size) conditions.push(eq(listings.size, filters.size as Listing["size"]));
  if (filters.sex) conditions.push(eq(listings.sex, filters.sex as Listing["sex"]));
  if (filters.age === "puppy") conditions.push(lte(listings.ageMonths, 11));
  if (filters.age === "adult") conditions.push(sql`${listings.ageMonths} between 12 and 83`);
  if (filters.age === "senior") conditions.push(sql`${listings.ageMonths} >= 84`);
  if (filters.maxPrice) conditions.push(lte(listings.priceCents, filters.maxPrice));
  if (filters.vaccinated) conditions.push(eq(listings.vaccinated, true));
  if (filters.sterilised) conditions.push(eq(listings.sterilised, true));

  const orderBy =
    filters.sort === "price_asc"
      ? asc(listings.priceCents)
      : filters.sort === "price_desc"
        ? desc(listings.priceCents)
        : filters.sort === "age_asc"
          ? asc(listings.ageMonths)
          : desc(listings.createdAt);

  const rows = await db
    .select({ listing: listings, rehomer: profiles })
    .from(listings)
    .innerJoin(profiles, eq(listings.rehomerId, profiles.id))
    .where(and(...conditions))
    .orderBy(orderBy);

  return rows.map((row) => ({ ...row.listing, rehomer: toPublicRehomer(row.rehomer) }));
}

export async function getListingWithRehomer(id: number) {
  const rows = await db
    .select({ listing: listings, rehomer: profiles })
    .from(listings)
    .innerJoin(profiles, eq(listings.rehomerId, profiles.id))
    .where(eq(listings.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getListingsByRehomer(rehomerId: number) {
  return db.select().from(listings).where(eq(listings.rehomerId, rehomerId)).orderBy(desc(listings.createdAt));
}

export async function getListingsByStatus(statuses: Listing["status"][]) {
  if (!statuses.length) return [];
  return db
    .select({ listing: listings, rehomer: profiles })
    .from(listings)
    .innerJoin(profiles, eq(listings.rehomerId, profiles.id))
    .where(inArray(listings.status, statuses))
    .orderBy(desc(listings.createdAt));
}

const adopterProfile = alias(profiles, "adopter_profile");
const rehomerProfile = alias(profiles, "rehomer_profile");
const escrowRow = alias(escrowPayments, "escrow_row");

export type ApplicationRow = Application & {
  listing: Pick<
    Listing,
    "id" | "name" | "breed" | "imageUrl" | "priceCents" | "city" | "province" | "status"
  >;
  adopter: Pick<Profile, "id" | "fullName" | "city" | "province" | "email">;
  rehomer: Pick<Profile, "id" | "fullName" | "city" | "province">;
  escrow: EscrowPayment | null;
};

export async function getApplicationsByAdopter(adopterId: number): Promise<ApplicationRow[]> {
  return loadApplications([eq(applications.adopterId, adopterId)]);
}

export async function getApplicationsByRehomer(rehomerId: number): Promise<ApplicationRow[]> {
  return loadApplications([eq(rehomerProfile.id, rehomerId)]);
}

export async function getApplicationsForAdmin(): Promise<ApplicationRow[]> {
  return loadApplications([]);
}

async function loadApplications(
  extraConditions: ReturnType<typeof eq>[],
): Promise<ApplicationRow[]> {
  const rows = await db
    .select({
      application: applications,
      listing: listings,
      adopter: adopterProfile,
      rehomer: rehomerProfile,
      escrow: escrowRow,
    })
    .from(applications)
    .innerJoin(listings, eq(applications.listingId, listings.id))
    .innerJoin(adopterProfile, eq(applications.adopterId, adopterProfile.id))
    .innerJoin(rehomerProfile, eq(listings.rehomerId, rehomerProfile.id))
    .leftJoin(escrowRow, eq(escrowRow.applicationId, applications.id))
    .where(extraConditions.length ? and(...extraConditions) : undefined)
    .orderBy(desc(applications.createdAt));

  return rows.map((row) => ({
    ...row.application,
    listing: {
      id: row.listing.id,
      name: row.listing.name,
      breed: row.listing.breed,
      imageUrl: row.listing.imageUrl,
      priceCents: row.listing.priceCents,
      city: row.listing.city,
      province: row.listing.province,
      status: row.listing.status,
    },
    adopter: {
      id: row.adopter.id,
      fullName: row.adopter.fullName,
      city: row.adopter.city,
      province: row.adopter.province,
      email: row.adopter.email,
    },
    rehomer: {
      id: row.rehomer.id,
      fullName: row.rehomer.fullName,
      city: row.rehomer.city,
      province: row.rehomer.province,
    },
    escrow: row.escrow ?? null,
  }));
}

export type CaseFile = {
  application: Application;
  listing: Listing;
  adopter: Profile;
  rehomer: Profile;
  escrow: EscrowPayment | null;
  voucher: VetVoucher | null;
  documents: (VetDocument & { uploadedBy: Profile | null })[];
  messages: (Message & { sender: Profile | null })[];
  logs: AuditLog[];
};

export async function getCaseFile(applicationId: number): Promise<CaseFile | null> {
  const [application] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, applicationId))
    .limit(1);
  if (!application) return null;

  const [listing] = await db
    .select()
    .from(listings)
    .where(eq(listings.id, application.listingId))
    .limit(1);
  const [adopter] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, application.adopterId))
    .limit(1);
  const [rehomer] = listing
    ? await db.select().from(profiles).where(eq(profiles.id, listing.rehomerId)).limit(1)
    : [];
  if (!listing || !adopter || !rehomer) return null;

  const [escrow] = await db
    .select()
    .from(escrowPayments)
    .where(eq(escrowPayments.applicationId, applicationId))
    .limit(1);
  const [voucher] = await db
    .select()
    .from(vetVouchers)
    .where(eq(vetVouchers.applicationId, applicationId))
    .limit(1);

  const documentRows = await db
    .select({ document: vetDocuments, uploader: profiles })
    .from(vetDocuments)
    .leftJoin(profiles, eq(vetDocuments.uploadedById, profiles.id))
    .where(eq(vetDocuments.applicationId, applicationId))
    .orderBy(desc(vetDocuments.createdAt));

  const messageRows = await db
    .select({ message: messages, sender: profiles })
    .from(messages)
    .leftJoin(profiles, eq(messages.senderId, profiles.id))
    .where(eq(messages.applicationId, applicationId))
    .orderBy(asc(messages.createdAt));

  const logs = await db
    .select()
    .from(auditLogs)
    .where(and(eq(auditLogs.entityType, "application"), eq(auditLogs.entityId, applicationId)))
    .orderBy(desc(auditLogs.createdAt));

  return {
    application,
    listing,
    adopter,
    rehomer,
    escrow: escrow ?? null,
    voucher: voucher ?? null,
    documents: documentRows.map((r) => ({ ...r.document, uploadedBy: r.uploader ?? null })),
    messages: messageRows.map((r) => ({ ...r.message, sender: r.sender ?? null })),
    logs,
  };
}

export async function getAdminStats() {
  const [pendingListings] = await db
    .select({ value: count() })
    .from(listings)
    .where(eq(listings.status, "pending_review"));
  const [liveListings] = await db
    .select({ value: count() })
    .from(listings)
    .where(eq(listings.status, "live"));
  const [openApplications] = await db
    .select({ value: count() })
    .from(applications)
    .where(inArray(applications.status, ["submitted", "under_review"]));
  const [heldEscrow] = await db
    .select({ value: sum(escrowPayments.amountCents) })
    .from(escrowPayments)
    .where(eq(escrowPayments.status, "held"));
  const [releasedEscrow] = await db
    .select({ value: sum(escrowPayments.payoutCents) })
    .from(escrowPayments)
    .where(eq(escrowPayments.status, "released"));
  const [fees] = await db
    .select({ value: sum(escrowPayments.feeCents) })
    .from(escrowPayments)
    .where(inArray(escrowPayments.status, ["held", "released"]));
  const [completed] = await db
    .select({ value: count() })
    .from(applications)
    .where(eq(applications.status, "completed"));
  const [docsPending] = await db
    .select({ value: count() })
    .from(vetDocuments)
    .where(eq(vetDocuments.status, "uploaded"));
  const [rehomers] = await db
    .select({ value: count() })
    .from(profiles)
    .where(eq(profiles.role, "rehomer"));
  const [totalDonations] = await db
    .select({ value: count() })
    .from(donations);
  const [donatedSum] = await db
    .select({ value: sum(donations.amountCents) })
    .from(donations);

  return {
    pendingListings: Number(pendingListings?.value ?? 0),
    liveListings: Number(liveListings?.value ?? 0),
    openApplications: Number(openApplications?.value ?? 0),
    heldEscrowCents: Number(heldEscrow?.value ?? 0),
    releasedCents: Number(releasedEscrow?.value ?? 0),
    feeCents: Number(fees?.value ?? 0),
    completedAdoptions: Number(completed?.value ?? 0),
    docsPending: Number(docsPending?.value ?? 0),
    rehomers: Number(rehomers?.value ?? 0),
    totalDonationsCount: Number(totalDonations?.value ?? 0),
    totalDonatedCents: Number(donatedSum?.value ?? 0),
  };
}

export type DonationWithDog = Donation & {
  listing: Pick<Listing, "id" | "name" | "breed" | "imageUrl"> | null;
  donor: Pick<Profile, "id" | "fullName"> | null;
};

export async function getDonations(limit = 100): Promise<DonationWithDog[]> {
  const rows = await db
    .select({
      donation: donations,
      listing: listings,
      donor: profiles,
    })
    .from(donations)
    .leftJoin(listings, eq(donations.listingId, listings.id))
    .leftJoin(profiles, eq(donations.donorId, profiles.id))
    .orderBy(desc(donations.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    ...r.donation,
    listing: r.listing
      ? {
          id: r.listing.id,
          name: r.listing.name,
          breed: r.listing.breed,
          imageUrl: r.listing.imageUrl,
        }
      : null,
    donor: r.donor ? { id: r.donor.id, fullName: r.donor.fullName } : null,
  }));
}

export async function getRecentDonations(limit = 12): Promise<DonationWithDog[]> {
  return getDonations(limit);
}

export async function getDonationsForDog(listingId: number): Promise<DonationWithDog[]> {
  const rows = await db
    .select({
      donation: donations,
      listing: listings,
      donor: profiles,
    })
    .from(donations)
    .leftJoin(listings, eq(donations.listingId, listings.id))
    .leftJoin(profiles, eq(donations.donorId, profiles.id))
    .where(eq(donations.listingId, listingId))
    .orderBy(desc(donations.createdAt));

  return rows.map((r) => ({
    ...r.donation,
    listing: r.listing
      ? {
          id: r.listing.id,
          name: r.listing.name,
          breed: r.listing.breed,
          imageUrl: r.listing.imageUrl,
        }
      : null,
    donor: r.donor ? { id: r.donor.id, fullName: r.donor.fullName } : null,
  }));
}

export async function getDonationStats() {
  const [totalRow] = await db
    .select({
      count: count(),
      sum: sum(donations.amountCents),
    })
    .from(donations);

  const fundRows = await db
    .select({
      fund: donations.fundAllocation,
      count: count(),
      sum: sum(donations.amountCents),
    })
    .from(donations)
    .groupBy(donations.fundAllocation);

  const totalCount = Number(totalRow?.count ?? 0);
  const totalCents = Number(totalRow?.sum ?? 0);

  const funds: Record<string, { count: number; cents: number }> = {};
  for (const row of fundRows) {
    funds[row.fund] = {
      count: Number(row.count ?? 0),
      cents: Number(row.sum ?? 0),
    };
  }

  return {
    totalCount,
    totalCents,
    funds,
  };
}

export async function getEscrowRows() {
  return db
    .select({
      escrow: escrowPayments,
      application: applications,
      listing: listings,
      adopter: adopterProfile,
      rehomer: rehomerProfile,
    })
    .from(escrowPayments)
    .innerJoin(applications, eq(escrowPayments.applicationId, applications.id))
    .innerJoin(listings, eq(escrowPayments.listingId, listings.id))
    .innerJoin(adopterProfile, eq(escrowPayments.adopterId, adopterProfile.id))
    .innerJoin(rehomerProfile, eq(escrowPayments.rehomerId, rehomerProfile.id))
    .orderBy(desc(escrowPayments.createdAt));
}

export async function getPendingDocuments() {
  return db
    .select({
      document: vetDocuments,
      application: applications,
      listing: listings,
      uploader: profiles,
    })
    .from(vetDocuments)
    .innerJoin(applications, eq(vetDocuments.applicationId, applications.id))
    .innerJoin(listings, eq(applications.listingId, listings.id))
    .leftJoin(profiles, eq(vetDocuments.uploadedById, profiles.id))
    .orderBy(desc(vetDocuments.createdAt));
}

export async function getProfiles() {
  return db.select().from(profiles).orderBy(asc(profiles.id));
}

export type SafeMessage = {
  id: number;
  body: string;
  createdAt: string;
  isSystem: boolean;
  senderRole: "admin" | "rehomer" | "adopter";
  senderName: string | null;
};

/**
 * Messages the viewer is allowed to see, stripped of every contact detail.
 * Adopters never learn who the rehomer is and vice versa – PLF is the middleman.
 */
export function messagesForViewer(
  caseFile: CaseFile,
  viewerRole: "admin" | "rehomer" | "adopter",
): SafeMessage[] {
  return caseFile.messages
    .filter(
      (message) =>
        viewerRole === "admin" ||
        message.recipientRole === viewerRole ||
        message.senderRole === viewerRole,
    )
    .map((message) => ({
      id: message.id,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
      isSystem: message.isSystem,
      senderRole: message.senderRole,
      senderName: message.isSystem ? null : message.sender?.fullName ?? null,
    }));
}
