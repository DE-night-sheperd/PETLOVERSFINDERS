/**
 * Seed script for petLoversFinders (PLF).
 * Run with:  node scripts/seed.mjs
 */
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;
const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const isLocal = /127\.0\.0\.1|localhost/.test(connectionString);
const pool = new Pool({
  connectionString,
  ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
});

const IMG = {
  nala: "https://images.pexels.com/photos/30586500/pexels-photo-30586500.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  bakkies: "https://images.pexels.com/photos/17894089/pexels-photo-17894089.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  zola: "https://images.pexels.com/photos/17628647/pexels-photo-17628647.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  meisje: "https://images.pexels.com/photos/12584231/pexels-photo-12584231.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  hunter: "https://images.pexels.com/photos/8146403/pexels-photo-8146403.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  lulu: "https://images.pexels.com/photos/39537892/pexels-photo-39537892.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  spotty: "https://images.pexels.com/photos/247937/pexels-photo-247937.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  brutus: "https://images.pexels.com/photos/25786020/pexels-photo-25786020.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  daisy: "https://images.pexels.com/photos/1322182/pexels-photo-1322182.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  rocky: "https://images.pexels.com/photos/20047090/pexels-photo-20047090.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  mielie: "https://images.pexels.com/photos/36952297/pexels-photo-36952297.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  simba: "https://images.pexels.com/photos/36953735/pexels-photo-36953735.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  koekoe: "https://images.pexels.com/photos/9635029/pexels-photo-9635029.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  pepper: "https://images.pexels.com/photos/29352511/pexels-photo-29352511.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};

const profiles = [
  [1, "Nomvula Khumalo", "nomvula@petloversfinders.co.za", "082 111 2233", "admin", "Johannesburg", "Gauteng", "PLF case manager. Reviews every listing, approves applications and releases escrow after handover.", true],
  [2, "Thandi Mokoena", "thandi.mokoena@example.co.za", "083 455 1290", "rehomer", "Johannesburg", "Gauteng", "Small home rescue in Soweto. All dogs are vet checked before listing.", true],
  [3, "Pieter van der Merwe", "pieter.vdm@example.co.za", "082 776 4410", "rehomer", "Cape Town", "Western Cape", "Rehoming family dogs after emigration. Registered with the local SPCA branch.", true],
  [4, "Lerato Dube", "lerato.dube@example.co.za", "071 226 8890", "rehomer", "Durban", "KwaZulu-Natal", "Fosters for a Durban rescue group and rehomes when space allows.", false],
  [5, "Johan Nel", "johan.nel@example.co.za", "084 903 1177", "rehomer", "Pretoria", "Gauteng", "Working-dog breeder rehoming retired and unsold litters responsibly.", true],
  [6, "Aisha Patel", "aisha.patel@example.co.za", "079 554 2210", "rehomer", "Gqeberha", "Eastern Cape", "Rehoming street rescues in the Eastern Cape.", false],
  [7, "Sipho Dlamini", "sipho.dlamini@example.co.za", "072 118 9034", "adopter", "Johannesburg", "Gauteng", "Grew up with Staffies. Has a walled garden and works from home.", true],
  [8, "Chantel Botha", "chantel.botha@example.co.za", "083 664 7712", "adopter", "Cape Town", "Western Cape", "Looking for a medium companion dog for an active family.", true],
  [9, "Kabelo Molefe", "kabelo.molefe@example.co.za", "071 448 2290", "adopter", "Durban", "KwaZulu-Natal", "First-time adopter with a big yard and no other pets.", false],
  [10, "Zanele Nkosi", "zanele.nkosi@example.co.za", "082 331 7788", "adopter", "Pretoria", "Gauteng", "Family with two children looking for a friendly Labrador.", true],
  [11, "Daniel Fourie", "daniel.fourie@example.co.za", "076 902 4411", "adopter", "Bloemfontein", "Free State", "Farm owner, experienced with high-energy working dogs.", true],
];

const listings = [
  // id, rehomer, name, breed, sex, ageMonths, size, energy, city, province, priceCents, vaccinated, sterilised, microchip, kids, dogs, status, image, daysAgo
  [1, 2, "Nala", "Africanis mix", "female", 14, "medium", "medium", "Johannesburg", "Gauteng", 85000, true, true, "981000012345678", true, true, "live", IMG.nala, 21],
  [2, 2, "Bakkies", "Boerboel", "male", 30, "giant", "medium", "Johannesburg", "Gauteng", 250000, true, true, "981000098765432", false, true, "live", IMG.bakkies, 14],
  [3, 3, "Zola", "Staffordshire Bull Terrier", "female", 20, "medium", "high", "Cape Town", "Western Cape", 120000, true, true, "981000045612378", true, false, "live", IMG.zola, 9],
  [4, 3, "Meisie", "Dachshund", "female", 96, "small", "low", "Cape Town", "Western Cape", 60000, true, true, "981000078945612", true, true, "live", IMG.meisie, 6],
  [5, 3, "Hunter", "German Shepherd", "male", 36, "large", "high", "Cape Town", "Western Cape", 180000, true, true, "981000032165498", false, true, "reserved", IMG.hunter, 17],
  [6, 4, "Lulu", "Labrador Retriever", "female", 10, "medium", "high", "Durban", "KwaZulu-Natal", 150000, true, false, null, true, true, "reserved", IMG.lulu, 12],
  [7, 4, "Spotty", "Jack Russell Terrier", "male", 48, "small", "high", "Durban", "KwaZulu-Natal", 70000, true, true, "981000065498712", true, true, "pending_review", IMG.spotty, 2],
  [8, 5, "Brutus", "Rottweiler", "male", 26, "large", "medium", "Pretoria", "Gauteng", 200000, true, true, "981000014785236", false, true, "live", IMG.brutus, 11],
  [9, 5, "Daisy", "Border Collie", "female", 18, "medium", "high", "Centurion", "Gauteng", 110000, true, true, "981000025896314", true, true, "live", IMG.daisy, 8],
  [10, 6, "Rocky", "American Pit Bull Terrier mix", "male", 22, "large", "medium", "Gqeberha", "Eastern Cape", 90000, true, true, "981000036987412", false, true, "live", IMG.rocky, 5],
  [11, 6, "Mielie", "Beagle", "female", 8, "small", "high", "Gqeberha", "Eastern Cape", 135000, true, false, null, true, true, "pending_review", IMG.mielie, 1],
  [12, 2, "Simba", "Vizsla", "male", 40, "medium", "high", "Johannesburg", "Gauteng", 160000, true, true, "981000012036547", true, true, "adopted", IMG.simba, 40],
  [13, 5, "Koekoe", "Maltese", "female", 60, "small", "low", "Pretoria", "Gauteng", 45000, false, true, null, true, true, "rejected", IMG.koekoe, 20],
  [14, 4, "Pepper", "Siberian Husky mix", "female", 16, "medium", "high", "Umhlanga", "KwaZulu-Natal", 220000, true, true, "981000074123698", false, false, "live", IMG.pepper, 4],
];

const descriptions = {
  Nala: "Nala is a gentle Africanis mix rescued from a township litter. She is house trained, walks well on a lead and adores children. Looking for a home with a secure garden and someone home during the day.",
  Bakkies: "Bakkies is a big, calm Boerboel who needs an experienced owner with a large property. He is protective but obedient, and responds well to a firm routine. Not suited to a home with small children.",
  Zola: "Zola is an energetic Staffie girl who loves the beach and long walks. She is people-focused and would thrive as the only dog in an active household. Sterilised, vaccinated and microchipped.",
  Meisie: "Meisie is a sweet senior Dachshund looking for a quiet retirement home. Short walks, a warm lap and soft food are all she asks for. She is good with cats and other calm dogs.",
  Hunter: "Hunter is a three-year-old German Shepherd with basic obedience training. He needs space to run and an owner who will keep up his mental stimulation. Good with older children.",
  Lulu: "Lulu is a playful Labrador puppy who will need sterilisation at six months (covered by the PLF vet voucher). She is crate trained, friendly with other dogs and brilliant with kids.",
  Spotty: "Spotty is a busy Jack Russell who needs a job. He is a proven mouser, travels well and would suit a smallholding or an active family. Vaccinated and microchipped.",
  Brutus: "Brutus is a powerful Rottweiler with a soft heart once he trusts you. He needs a confident handler, secure fencing and no cats. Current on all vaccinations and microchipped.",
  Daisy: "Daisy is a clever Border Collie who would excel at agility. She is extremely loyal, good with children and needs daily exercise. Sterilised and microchipped.",
  Rocky: "Rocky is a well-socialised Pit Bull mix from a township rescue. He is affectionate, knows basic commands and walks beautifully on a harness. Needs a home with no other dogs.",
  Mielie: "Mielie is a curious Beagle puppy with a nose for trouble and a heart of gold. She will need a secure yard and plenty of sniff walks. Vaccinations up to date.",
  Simba: "Simba is an athletic Vizsla who needs a running partner. He is affectionate, good with dogs and children, and would suit an outdoorsy family.",
  Koekoe: "Koekoe is a tiny Maltese who would suit a quiet apartment home. She is house trained and loves being carried. Vaccination record was incomplete at listing time.",
  Pepper: "Pepper is a striking Husky mix with endless energy. She needs a very secure property, daily exercise and an experienced owner. Not suited to flats or first-time owners.",
};

const applications = [
  // id, listing, adopter, homeType, yard, kids, pets, exp, message, status, daysAgo
  [1, 5, 8, "Freestanding house", true, true, false, 6, "We have a large walled garden in Table View and two teenage children who have grown up with Shepherds. I work from home three days a week and we walk the dogs on the beach every morning. We are happy to go through the PLF escrow process.", "paid", 10],
  [2, 1, 7, "Townhouse / cluster", true, false, true, 12, "I have a secure townhouse garden and an older Staffie who is looking for a companion. I work hybrid and can walk twice a day. I understand the adoption fee is held in escrow until handover.", "submitted", 2],
  [3, 3, 9, "Freestanding house", true, false, false, 0, "First-time adopter but I grew up around dogs at my grandmother's house in Umlazi. Big yard, no other pets, and I am home most evenings. PLF can call me any time.", "under_review", 4],
  [4, 12, 11, "Smallholding / farm", true, false, true, 15, "We run a smallholding outside Bloemfontein with space to run. Our previous Vizsla passed away last year at 14. Experienced, patient and able to handle a high-energy dog.", "completed", 38],
  [5, 6, 10, "Freestanding house", true, true, false, 4, "Two children aged 6 and 9, both gentle with animals. We have a fully walled garden and a vet in Centurion we have used for years. Happy to pay the deposit into escrow today.", "approved", 3],
  [6, 8, 7, "Freestanding house", true, false, false, 12, "I have handled large breeds before and my property has 2.4 m walls. Brutus would be the only pet. I can commit to training classes and daily exercise.", "docs_pending", 15],
  [7, 10, 9, "Apartment / flat", false, false, true, 0, "I live in a second-floor flat with a small balcony and a cat. I would love to adopt Rocky and take him to the park daily.", "declined", 7],
  [8, 2, 8, "Smallholding / farm", true, true, true, 10, "We have 4 hectares outside Wellington, secure fencing and no close neighbours. Our children are 14 and 16. We have owned Boerboels for 20 years.", "handover_scheduled", 20],
];

const escrowSeed = [
  // applicationId, status, daysAgo paid, daysAgo released
  [1, "held", 9, null],
  [4, "released", 37, 30],
  [5, "awaiting_payment", null, null],
  [6, "held", 14, null],
  [8, "held", 19, null],
];

const voucherSeed = [
  // applicationId, status, daysAgo issued, daysAgo redeemed
  [1, "issued", 9, null],
  [4, "redeemed", 37, 34],
  [5, "issued", 3, null],
  [6, "redeemed", 14, 6],
  [8, "redeemed", 19, 12],
];

const documentSeed = [
  // applicationId, uploadedBy, type, fileName, status, note, daysAgo
  [4, 2, "sterilisation_certificate", "simba-sterilisation-certificate.pdf", "verified", null, 34],
  [4, 2, "vaccination_record", "simba-5in1-rabies.pdf", "verified", null, 34],
  [4, 2, "microchip_certificate", "simba-microchip-981.pdf", "verified", null, 34],
  [6, 5, "vaccination_record", "brutus-vaccination-2025.pdf", "verified", "Matched the practice stamp and date.", 6],
  [6, 5, "health_certificate", "brutus-health-check.pdf", "uploaded", null, 1],
  [8, 2, "sterilisation_certificate", "bakkies-sterilisation.pdf", "verified", null, 12],
  [8, 2, "vaccination_record", "bakkies-vaccinations.pdf", "verified", null, 12],
  [8, 2, "health_certificate", "bakkies-vet-clearance.pdf", "verified", "Clear and legible.", 11],
];

const messageSeed = [
  // applicationId, senderId|null, senderRole, recipientRole, body, isSystem, daysAgo
  [1, null, "admin", "adopter", "Your application for Hunter was approved. Pay the escrow deposit of R 1 800.00 to secure the adoption – PLF holds the funds until handover is complete.", true, 9],
  [1, null, "admin", "adopter", "Payment of R 1 800.00 received and is now held in PLF escrow (ref PF-8KQ2MV). The rehomer has been asked to complete the pre-handover vet clearance.", true, 9],
  [1, null, "admin", "rehomer", "Escrow deposit received for Hunter. Please take the dog to the allocated vet practice with your PLF voucher and upload the clearance documents.", true, 9],
  [1, 3, "rehomer", "admin", "Hi Nomvula, I can take Hunter to Constantiaberg Vet Clinic on Thursday morning. Is that soon enough?", false, 8],
  [1, 1, "admin", "rehomer", "Thursday is perfect Pieter. Upload the certificates here afterwards and I will verify them the same day.", false, 8],
  [4, null, "admin", "rehomer", "Handover confirmed by PLF. R 1 440.00 was released to the rehomer and the adoption is complete.", true, 30],
  [5, null, "admin", "adopter", "Your application for Lulu was approved. Pay the escrow deposit of R 1 500.00 to secure the adoption.", true, 3],
  [6, null, "admin", "rehomer", "PLF verified the vaccination record for Brutus. The veterinary health certificate is still outstanding – please upload it so we can schedule the handover.", true, 1],
  [8, 1, "admin", "rehomer", "All three documents verified. I have scheduled the handover for Saturday 10:00 at the Fourways Animal Hospital – please bring Bakkies' collar and lead.", false, 10],
  [8, 2, "rehomer", "admin", "Thank you, Saturday works. I will bring his vet book as well.", false, 10],
];

const logSeed = [
  // actorId, actorRole, action, entityType, entityId, note, daysAgo
  [1, "admin", "listing_approved", "listing", 1, "Verified with the SPCA branch.", 20],
  [1, "admin", "listing_approved", "listing", 5, null, 16],
  [1, "admin", "listing_rejected", "listing", 13, "Vaccination record incomplete – re-submit once the 5-in-1 is done.", 19],
  [1, "admin", "application_approved", "application", 1, "Strong references and a secure property.", 9],
  [1, "admin", "application_review_started", "application", 3, null, 3],
  [1, "admin", "application_declined", "application", 7, "Second-floor flat with a resident cat is not suitable for a large breed.", 6],
  [1, "admin", "documents_verified", "application", 8, "Full clearance pack verified.", 11],
  [1, "admin", "handover_scheduled", "application", 8, "Saturday 10:00, Fourways Animal Hospital.", 10],
  [1, "admin", "handover_completed", "application", 4, "Escrow released to rehomer (payout R 1 440.00).", 30],
  [7, "adopter", "application_submitted", "application", 2, "Application for Nala.", 2],
];

const donationSeed = [
  // id, donorId, name, email, amountCents, fund, listingId, msg, isAnon, ref, daysAgo
  [1, 7, "Sipho Dlamini", "sipho.dlamini@example.co.za", 50000, "vet_care", 1, "Sponsoring sweet Nala's full vet clearance voucher. Go get your forever home!", false, "DON-ZA-89102", 15],
  [2, 8, "Chantel Botha", "chantel.botha@example.co.za", 100000, "township_sterilisation", null, "In loving memory of Bruno. Keep spaying and neutering in our communities.", false, "DON-ZA-89103", 14],
  [3, null, "Anonymous Supporter", null, 25000, "emergency_medical", null, "For the emergency medical fund, every dog deserves pain relief and care.", true, "DON-ZA-89104", 10],
  [4, 10, "Zanele Nkosi", "zanele.nkosi@example.co.za", 50000, "vet_care", 6, "Lulu is such a treasure, happy to sponsor her vaccinations and health check.", false, "DON-ZA-89105", 8],
  [5, null, "Dr. Megan van Zyl", "megan.vz@brooklynvet.co.za", 250000, "general", null, "From Brooklyn Vet clinic staff. Supporting safe, transparent rehoming in SA.", false, "DON-ZA-89106", 6],
  [6, 11, "Daniel Fourie", "daniel.fourie@example.co.za", 100000, "adoption_subsidy", 10, "Rocky is a magnificent dog. Hope this subsidy helps find him a responsible farm home.", false, "DON-ZA-89107", 5],
  [7, null, "Anonymous Supporter", null, 10000, "vet_care", 3, "Small gift for Zola's 5-in-1 booster.", true, "DON-ZA-89108", 3],
  [8, null, "The Pretorius Family", "pretorius.fam@gmail.com", 75000, "emergency_medical", null, "Thank you PLF for protecting rehomed dogs from illegal breeding and scams.", false, "DON-ZA-89109", 1],
];

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `TRUNCATE donations, audit_logs, messages, vet_documents, vet_vouchers, escrow_payments, applications, listings, profiles RESTART IDENTITY CASCADE`,
    );

    for (const p of profiles) {
      await client.query(
        `INSERT INTO profiles (id, full_name, email, phone, role, city, province, about, verified, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now() - interval '120 days')`,
        p,
      );
    }

    for (const l of listings) {
      const [id, rehomerId, name, breed, sex, ageMonths, size, energy, city, province, price, vac, ster, chip, kids, dogs, status, image, daysAgo] = l;
      await client.query(
        `INSERT INTO listings (id, rehomer_id, name, breed, sex, age_months, size, energy, description, image_url, city, province, price_cents, vaccinated, sterilised, microchip, good_with_kids, good_with_dogs, status, admin_note, created_at, reviewed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20, now() - ($21 || ' days')::interval, CASE WHEN $22 THEN now() - ($21 || ' days')::interval ELSE NULL END)`,
        [
          id, rehomerId, name, breed, sex, ageMonths, size, energy, descriptions[name] ?? "", image, city, province,
          price, vac, ster, chip, kids, dogs, status,
          status === "rejected" ? "Vaccination record incomplete – re-submit once the 5-in-1 is done." : null,
          daysAgo, status !== "pending_review",
        ],
      );
    }

    for (const a of applications) {
      const [id, listingId, adopterId, homeType, yard, kids, pets, exp, msg, status, daysAgo] = a;
      await client.query(
        `INSERT INTO applications (id, listing_id, adopter_id, home_type, has_yard, has_children, has_other_pets, experience_years, message, status, admin_note, created_at, decided_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now() - ($12 || ' days')::interval, CASE WHEN $13 THEN now() - ($12 || ' days')::interval ELSE NULL END)`,
        [
          id, listingId, adopterId, homeType, yard, kids, pets, exp, msg, status,
          status === "declined" ? "Second-floor flat with a resident cat is not suitable for a large breed." : null,
          daysAgo, status !== "submitted",
        ],
      );
    }

    for (const e of escrowSeed) {
      const [applicationId, status, paidDays, releasedDays] = e;
      const app = applications.find((a) => a[0] === applicationId);
      const listing = listings.find((l) => l[0] === app[1]);
      const amount = listing[10];
      const fee = Math.round(amount * 0.1);
      await client.query(
        `INSERT INTO escrow_payments (application_id, listing_id, adopter_id, rehomer_id, amount_cents, fee_cents, payout_cents, status, provider, provider_reference, paid_at, released_at, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'PayFast (sandbox)',$9, CASE WHEN $10::int IS NULL THEN NULL ELSE now() - ($10::int || ' days')::interval END, CASE WHEN $11::int IS NULL THEN NULL ELSE now() - ($11::int || ' days')::interval END, now() - interval '30 days')`,
        [
          applicationId, listing[0], app[2], listing[1], amount, fee, amount - fee, status,
          `PF-${String(applicationId).padStart(2, "0")}SEED`, paidDays, releasedDays,
        ],
      );
    }

    const practices = [
      ["Brooklyn Veterinary Clinic", "Pretoria, Gauteng"],
      ["Fourways Animal Hospital", "Johannesburg, Gauteng"],
      ["Constantiaberg Vet Clinic", "Cape Town, Western Cape"],
      ["Umhlanga Vet Hospital", "Durban, KwaZulu-Natal"],
      ["Summerstrand Animal Clinic", "Gqeberha, Eastern Cape"],
    ];

    for (const v of voucherSeed) {
      const [applicationId, status, issuedDays, redeemedDays] = v;
      const practice = practices[applicationId % practices.length];
      await client.query(
        `INSERT INTO vet_vouchers (application_id, listing_id, code, vet_practice, vet_suburb, covers, status, issued_at, expires_at, redeemed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7, now() - ($8::int || ' days')::interval, now() - ($8::int || ' days')::interval + interval '30 days', CASE WHEN $9::int IS NULL THEN NULL ELSE now() - ($9::int || ' days')::interval END)`,
        [
          applicationId,
          applications.find((a) => a[0] === applicationId)[1],
          `PLF-VET-${String(applicationId).padStart(6, "0").slice(0, 6)}`,
          practice[0], practice[1],
          "Pre-handover veterinary clearance, sterilisation check and 5-in-1 vaccination",
          status, issuedDays, redeemedDays,
        ],
      );
    }

    for (const d of documentSeed) {
      const [applicationId, uploadedBy, type, fileName, status, note, daysAgo] = d;
      const titles = {
        sterilisation_certificate: "Sterilisation certificate",
        vaccination_record: "Vaccination record (5-in-1 / rabies)",
        health_certificate: "Veterinary health certificate",
        microchip_certificate: "Microchip certificate",
      };
      await client.query(
        `INSERT INTO vet_documents (application_id, uploaded_by_id, document_type, title, file_name, status, reviewer_note, reviewed_by_id, reviewed_at, created_at)
         VALUES ($1,$2,$3,$8,$4,$5,$6, CASE WHEN $5::plf_document_status = 'uploaded' THEN NULL ELSE 1 END, CASE WHEN $5::plf_document_status = 'uploaded' THEN NULL ELSE now() - ($7::int || ' days')::interval END, now() - ($7::int || ' days')::interval)`,
        [applicationId, uploadedBy, type, fileName, status, note, daysAgo, titles[type] ?? type],
      );
    }

    for (const m of messageSeed) {
      const [applicationId, senderId, senderRole, recipientRole, body, isSystem, daysAgo] = m;
      await client.query(
        `INSERT INTO messages (application_id, sender_id, sender_role, recipient_role, body, is_system, created_at)
         VALUES ($1,$2,$3,$4,$5,$6, now() - ($7::int || ' days')::interval)`,
        [applicationId, senderId, senderRole, recipientRole, body, isSystem, daysAgo],
      );
    }

    for (const l of logSeed) {
      const [actorId, actorRole, action, entityType, entityId, note, daysAgo] = l;
      await client.query(
        `INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, note, created_at)
         VALUES ($1,$2,$3,$4,$5,$6, now() - ($7::int || ' days')::interval)`,
        [actorId, actorRole, action, entityType, entityId, note, daysAgo],
      );
    }

    for (const d of donationSeed) {
      const [id, donorId, name, email, amountCents, fund, listingId, msg, isAnon, ref, daysAgo] = d;
      await client.query(
        `INSERT INTO donations (id, donor_id, donor_name, donor_email, amount_cents, fund_allocation, listing_id, message, is_anonymous, status, provider, provider_reference, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'completed','PayFast Instant EFT (sandbox)',$10, now() - ($11::int || ' days')::interval)`,
        [id, donorId, name, email, amountCents, fund, listingId, msg, isAnon, ref, daysAgo],
      );
    }

    await client.query(
      `SELECT setval('profiles_id_seq', (SELECT MAX(id) FROM profiles)),
              setval('listings_id_seq', (SELECT MAX(id) FROM listings)),
              setval('applications_id_seq', (SELECT MAX(id) FROM applications)),
              setval('escrow_payments_id_seq', (SELECT MAX(id) FROM escrow_payments)),
              setval('vet_vouchers_id_seq', (SELECT MAX(id) FROM vet_vouchers)),
              setval('vet_documents_id_seq', (SELECT MAX(id) FROM vet_documents)),
              setval('messages_id_seq', (SELECT MAX(id) FROM messages)),
              setval('audit_logs_id_seq', (SELECT MAX(id) FROM audit_logs)),
              setval('donations_id_seq', (SELECT MAX(id) FROM donations))`,
    );

    await client.query("COMMIT");
    const counts = await client.query(
      `SELECT (SELECT count(*) FROM profiles) AS profiles, (SELECT count(*) FROM listings) AS listings,
              (SELECT count(*) FROM applications) AS applications, (SELECT count(*) FROM escrow_payments) AS escrow,
              (SELECT count(*) FROM vet_vouchers) AS vouchers, (SELECT count(*) FROM vet_documents) AS documents,
              (SELECT count(*) FROM messages) AS messages, (SELECT count(*) FROM audit_logs) AS logs,
              (SELECT count(*) FROM donations) AS donations`,
    );
    console.log("Seed complete:", counts.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
