import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("plf_role", ["admin", "rehomer", "adopter"]);

export const sexEnum = pgEnum("plf_sex", ["male", "female"]);
export const sizeEnum = pgEnum("plf_size", ["small", "medium", "large", "giant"]);
export const energyEnum = pgEnum("plf_energy", ["low", "medium", "high"]);

export const listingStatusEnum = pgEnum("plf_listing_status", [
  "pending_review",
  "live",
  "rejected",
  "reserved",
  "adopted",
  "withdrawn",
]);

export const applicationStatusEnum = pgEnum("plf_application_status", [
  "submitted",
  "under_review",
  "approved",
  "declined",
  "paid",
  "docs_pending",
  "handover_scheduled",
  "completed",
  "cancelled",
]);

export const escrowStatusEnum = pgEnum("plf_escrow_status", [
  "awaiting_payment",
  "held",
  "released",
  "refunded",
]);

export const voucherStatusEnum = pgEnum("plf_voucher_status", [
  "issued",
  "redeemed",
  "expired",
]);

export const documentStatusEnum = pgEnum("plf_document_status", [
  "uploaded",
  "verified",
  "rejected",
]);

export const recipientRoleEnum = pgEnum("plf_recipient_role", [
  "admin",
  "rehomer",
  "adopter",
]);

export const profiles = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull().unique(),
    phone: text("phone"),
    role: roleEnum("role").notNull().default("adopter"),
    city: text("city"),
    province: text("province"),
    about: text("about"),
    verified: boolean("verified").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("profiles_role_idx").on(t.role)],
);

export const listings = pgTable(
  "listings",
  {
    id: serial("id").primaryKey(),
    rehomerId: integer("rehomer_id")
      .notNull()
      .references(() => profiles.id),
    name: text("name").notNull(),
    breed: text("breed").notNull(),
    sex: sexEnum("sex").notNull(),
    ageMonths: integer("age_months").notNull(),
    size: sizeEnum("size").notNull(),
    energy: energyEnum("energy").notNull().default("medium"),
    description: text("description").notNull(),
    imageUrl: text("image_url"),
    city: text("city").notNull(),
    province: text("province").notNull(),
    priceCents: integer("price_cents").notNull(),
    vaccinated: boolean("vaccinated").notNull().default(false),
    sterilised: boolean("sterilised").notNull().default(false),
    microchip: text("microchip"),
    goodWithKids: boolean("good_with_kids").notNull().default(false),
    goodWithDogs: boolean("good_with_dogs").notNull().default(false),
    status: listingStatusEnum("status").notNull().default("pending_review"),
    adminNote: text("admin_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  },
  (t) => [index("listings_status_idx").on(t.status, t.province)],
);

export const applications = pgTable(
  "applications",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id),
    adopterId: integer("adopter_id")
      .notNull()
      .references(() => profiles.id),
    homeType: text("home_type").notNull(),
    hasYard: boolean("has_yard").notNull().default(false),
    hasChildren: boolean("has_children").notNull().default(false),
    hasOtherPets: boolean("has_other_pets").notNull().default(false),
    experienceYears: integer("experience_years").notNull().default(0),
    message: text("message").notNull(),
    status: applicationStatusEnum("status").notNull().default("submitted"),
    adminNote: text("admin_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("applications_listing_adopter_idx").on(t.listingId, t.adopterId)],
);

export const escrowPayments = pgTable(
  "escrow_payments",
  {
    id: serial("id").primaryKey(),
    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id)
      .unique(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id),
    adopterId: integer("adopter_id")
      .notNull()
      .references(() => profiles.id),
    rehomerId: integer("rehomer_id")
      .notNull()
      .references(() => profiles.id),
    amountCents: integer("amount_cents").notNull(),
    feeCents: integer("fee_cents").notNull(),
    payoutCents: integer("payout_cents").notNull(),
    status: escrowStatusEnum("status").notNull().default("awaiting_payment"),
    provider: text("provider").notNull().default("PayFast (sandbox)"),
    providerReference: text("provider_reference"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("escrow_status_idx").on(t.status)],
);

export const vetVouchers = pgTable(
  "vet_vouchers",
  {
    id: serial("id").primaryKey(),
    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id)
      .unique(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id),
    code: text("code").notNull().unique(),
    vetPractice: text("vet_practice").notNull(),
    vetSuburb: text("vet_suburb").notNull(),
    covers: text("covers").notNull(),
    status: voucherStatusEnum("status").notNull().default("issued"),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true }),
  },
  (t) => [index("vet_vouchers_status_idx").on(t.status)],
);

export const vetDocuments = pgTable(
  "vet_documents",
  {
    id: serial("id").primaryKey(),
    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id),
    uploadedById: integer("uploaded_by_id")
      .notNull()
      .references(() => profiles.id),
    documentType: text("document_type").notNull(),
    title: text("title").notNull(),
    fileName: text("file_name").notNull(),
    status: documentStatusEnum("status").notNull().default("uploaded"),
    reviewerNote: text("reviewer_note"),
    reviewedById: integer("reviewed_by_id").references(() => profiles.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("vet_documents_status_idx").on(t.status)],
);

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id")
    .notNull()
    .references(() => applications.id),
  senderId: integer("sender_id").references(() => profiles.id),
  senderRole: roleEnum("sender_role").notNull().default("admin"),
  recipientRole: recipientRoleEnum("recipient_role").notNull().default("admin"),
  body: text("body").notNull(),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorId: integer("actor_id").references(() => profiles.id),
  actorRole: roleEnum("actor_role").notNull().default("admin"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: integer("entity_id").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const donations = pgTable(
  "donations",
  {
    id: serial("id").primaryKey(),
    donorId: integer("donor_id").references(() => profiles.id),
    donorName: text("donor_name").notNull(),
    donorEmail: text("donor_email"),
    amountCents: integer("amount_cents").notNull(),
    fundAllocation: text("fund_allocation").notNull().default("vet_care"),
    listingId: integer("listing_id").references(() => listings.id),
    message: text("message"),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    status: text("status").notNull().default("completed"),
    provider: text("provider").notNull().default("PayFast (sandbox)"),
    providerReference: text("provider_reference"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("donations_fund_idx").on(t.fundAllocation)],
);

export type Profile = typeof profiles.$inferSelect;
export type Donation = typeof donations.$inferSelect;
export type Listing = typeof listings.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type EscrowPayment = typeof escrowPayments.$inferSelect;
export type VetVoucher = typeof vetVouchers.$inferSelect;
export type VetDocument = typeof vetDocuments.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
