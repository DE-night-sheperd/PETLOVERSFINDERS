export type Tone = "green" | "amber" | "red" | "slate" | "blue" | "clay" | "violet";

export const PLATFORM_NAME = "petLoversFinders";
export const PLATFORM_SHORT = "PLF";
export const PLATFORM_FEE_RATE = 0.1;

export const PROVINCES = [
  "Gauteng",
  "Western Cape",
  "KwaZulu-Natal",
  "Eastern Cape",
  "Free State",
  "Mpumalanga",
  "Limpopo",
  "North West",
  "Northern Cape",
] as const;

export const SEXES = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
] as const;

export const SIZES = [
  { value: "small", label: "Small", hint: "under 10 kg" },
  { value: "medium", label: "Medium", hint: "10 – 25 kg" },
  { value: "large", label: "Large", hint: "25 – 45 kg" },
  { value: "giant", label: "Giant", hint: "45 kg +" },
] as const;

export const ENERGIES = [
  { value: "low", label: "Couch potato" },
  { value: "medium", label: "Balanced" },
  { value: "high", label: "High energy" },
] as const;

export const HOME_TYPES = [
  "Freestanding house",
  "Townhouse / cluster",
  "Apartment / flat",
  "Smallholding / farm",
  "Other",
] as const;

export const AGE_BANDS = [
  { value: "puppy", label: "Puppy (under 12 months)" },
  { value: "adult", label: "Adult (1 – 7 years)" },
  { value: "senior", label: "Senior (7+ years)" },
] as const;

export type StatusMeta = { label: string; tone: Tone; hint?: string };

export const LISTING_STATUS: Record<string, StatusMeta> = {
  pending_review: {
    label: "Pending PLF review",
    tone: "amber",
    hint: "A PLF admin is checking the listing before it goes live.",
  },
  live: { label: "Available for adoption", tone: "green" },
  rejected: { label: "Not approved", tone: "red" },
  reserved: { label: "Reserved", tone: "blue", hint: "An approved adopter has paid the escrow deposit." },
  adopted: { label: "Adopted", tone: "violet" },
  withdrawn: { label: "Withdrawn by rehomer", tone: "slate" },
};

export const APPLICATION_STATUS: Record<string, StatusMeta> = {
  submitted: { label: "Application submitted", tone: "slate", hint: "Waiting for a PLF admin to review." },
  under_review: { label: "Under PLF review", tone: "blue" },
  approved: { label: "Approved – payment due", tone: "green", hint: "Pay the escrow deposit to secure the adoption." },
  declined: { label: "Declined", tone: "red" },
  paid: { label: "Deposit held in escrow", tone: "clay", hint: "Rehomer must complete the pre-handover vet clearance." },
  docs_pending: { label: "Vet documents awaiting PLF", tone: "amber" },
  handover_scheduled: { label: "Handover scheduled", tone: "blue", hint: "PLF is coordinating the handover with both parties." },
  completed: { label: "Completed", tone: "violet" },
  cancelled: { label: "Cancelled", tone: "slate" },
};

export const ESCROW_STATUS: Record<string, StatusMeta> = {
  awaiting_payment: { label: "Awaiting payment", tone: "amber" },
  held: { label: "Held in escrow", tone: "clay" },
  released: { label: "Released to rehomer", tone: "green" },
  refunded: { label: "Refunded to adopter", tone: "slate" },
};

export const VOUCHER_STATUS: Record<string, StatusMeta> = {
  issued: { label: "Issued", tone: "blue" },
  redeemed: { label: "Redeemed at vet", tone: "green" },
  expired: { label: "Expired", tone: "red" },
};

export const DOCUMENT_STATUS: Record<string, StatusMeta> = {
  uploaded: { label: "Awaiting PLF verification", tone: "amber" },
  verified: { label: "Verified by PLF", tone: "green" },
  rejected: { label: "Rejected – re-upload needed", tone: "red" },
};

export const DOC_TYPES = [
  { value: "sterilisation_certificate", label: "Sterilisation certificate" },
  { value: "vaccination_record", label: "Vaccination record (5-in-1 / rabies)" },
  { value: "health_certificate", label: "Veterinary health certificate" },
  { value: "microchip_certificate", label: "Microchip certificate" },
] as const;

export const VET_PRACTICES = [
  { name: "Brooklyn Veterinary Clinic", suburb: "Pretoria, Gauteng" },
  { name: "Fourways Animal Hospital", suburb: "Johannesburg, Gauteng" },
  { name: "Constantiaberg Vet Clinic", suburb: "Cape Town, Western Cape" },
  { name: "Umhlanga Vet Hospital", suburb: "Durban, KwaZulu-Natal" },
  { name: "Summerstrand Animal Clinic", suburb: "Gqeberha, Eastern Cape" },
] as const;

export const labelFor = (map: Record<string, StatusMeta>, key: string | null | undefined) =>
  (key && map[key]?.label) || "Unknown";

export const sizeLabel = (value: string) =>
  SIZES.find((s) => s.value === value)?.label ?? value;

export const sexLabel = (value: string) =>
  SEXES.find((s) => s.value === value)?.label ?? value;

export const energyLabel = (value: string) =>
  ENERGIES.find((s) => s.value === value)?.label ?? value;

export const docTypeLabel = (value: string) =>
  DOC_TYPES.find((d) => d.value === value)?.label ?? value;

export const DONATION_FUNDS = [
  {
    value: "vet_care",
    label: "Pre-Handover Vet Voucher Fund",
    description: "Funds medical checks, 5-in-1 vaccines and health certificates for listed rescues.",
  },
  {
    value: "emergency_medical",
    label: "Emergency Medical & Surgery Fund",
    description: "Urgent treatments, broken bones, tick bite fever, and critical care for vulnerable rescues.",
  },
  {
    value: "township_sterilisation",
    label: "Township & Rural Spay/Neuter Drive",
    description: "Mobile spay/neuter outreach in under-resourced communities to curb pet overpopulation.",
  },
  {
    value: "adoption_subsidy",
    label: "Adoption Fee Subsidy Fund",
    description: "Helps senior dogs, special-needs dogs, and loving low-income families with adoption fees.",
  },
  {
    value: "general",
    label: "Where Most Needed (General Rescue Fund)",
    description: "Flexible funding for emergency food, safe transport, and immediate shelter intervention.",
  },
] as const;

export const DONATION_TIERS = [
  {
    amountRand: 100,
    amountCents: 10000,
    title: "Vaccine Pack",
    impact: "Provides full 5-in-1 + rabies vaccination for 1 dog",
  },
  {
    amountRand: 250,
    amountCents: 25000,
    title: "Microchip & Dewormer",
    impact: "Permanent ISO microchip registration and full deworming course",
  },
  {
    amountRand: 500,
    amountCents: 50000,
    title: "Full Vet Clearance Voucher",
    impact: "Complete pre-handover veterinary clearance and health certificate",
    popular: true,
  },
  {
    amountRand: 1000,
    amountCents: 100000,
    title: "Spay / Neuter Sponsorship",
    impact: "Sterilisation surgery to prevent unwanted litters and health issues",
  },
  {
    amountRand: 2500,
    amountCents: 250000,
    title: "Full Rescue Sponsorship",
    impact: "Covers complete vet clearance, sterilization, transport and starter pack",
  },
] as const;

export const fundLabel = (value: string) =>
  DONATION_FUNDS.find((f) => f.value === value)?.label ?? value;
