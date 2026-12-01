import Link from "next/link";
import { DonationForm } from "@/components/DonationForm";
import { DogImage } from "@/components/DogImage";
import { Card, SectionHeading, Stat, PawMark, ShieldIcon } from "@/components/ui";
import { getDonationStats, getRecentDonations, getListingWithRehomer } from "@/lib/queries";
import { getSessionProfile } from "@/lib/session";
import { rand, timeAgo } from "@/lib/format";
import { DONATION_FUNDS, fundLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Donate to PLF Veterinary & Rescue Fund",
  description:
    "Directly fund pre-handover vet clearance vouchers, vaccinations, microchips and emergency medical care for rehomed dogs across South Africa.",
};

type SearchParams = Promise<{ dogId?: string; fund?: string }>;

export default async function DonatePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getSessionProfile();

  let initialDog: { id: number; name: string; breed: string; imageUrl?: string | null } | null = null;
  if (params.dogId) {
    const dogData = await getListingWithRehomer(Number.parseInt(params.dogId, 10));
    if (dogData) {
      initialDog = {
        id: dogData.listing.id,
        name: dogData.listing.name,
        breed: dogData.listing.breed,
        imageUrl: dogData.listing.imageUrl,
      };
    }
  }

  const [stats, recentDonations] = await Promise.all([
    getDonationStats(),
    getRecentDonations(8),
  ]);

  const vouchersFunded = Math.floor(stats.totalCents / 50000);
  const vaccinesFunded = Math.floor(stats.totalCents / 10000);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Hero */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip border-clay-300 bg-clay-100 text-clay-700">
          <PawMark className="h-3.5 w-3.5 text-clay-600" />
          petLoversFinders Veterinary & Rescue Fund
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-forest-900 sm:text-5xl">
          Help every South African rescue get cleared, vaccinated and safely rehomed.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-forest-900/70 sm:text-lg">
          Unlike ordinary classifieds, PLF guarantees pre-handover veterinary clearance for every dog.
          Your donation pays for SPCA and partner clinic vouchers, township sterilisation drives,
          and emergency medical care so vulnerable dogs never fall through the cracks.
        </p>
      </div>

      {/* Impact Stats */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Total Donated to Date"
          value={rand(stats.totalCents)}
          tone="green"
          hint="100% applied to animal veterinary care"
        />
        <Stat
          label="Vet Vouchers Funded"
          value={String(vouchersFunded)}
          tone="clay"
          hint="Equivalent R500 full health clearances"
        />
        <Stat
          label="Vaccinations Provided"
          value={String(vaccinesFunded)}
          tone="blue"
          hint="5-in-1 and rabies protection"
        />
        <Stat
          label="Generous Supporters"
          value={String(stats.totalCount)}
          tone="violet"
          hint="Across all 9 provinces"
        />
      </div>

      {/* Main Form & Breakdown */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="mb-4">
            <h2 className="font-display text-2xl font-semibold text-forest-900">
              {initialDog ? `Sponsor ${initialDog.name}'s Medical Care` : "Make a Gift Today"}
            </h2>
            <p className="text-sm text-forest-900/65">
              Choose an impact tier or enter any amount. Every Rand goes directly to animal healthcare.
            </p>
          </div>

          <DonationForm
            user={user}
            initialDog={initialDog}
            initialFund={params.fund || "vet_care"}
          />
        </div>

        {/* Sidebar Breakdown */}
        <div className="space-y-6">
          {initialDog ? (
            <Card className="flex items-center gap-4 border-clay-300 bg-clay-50/70 p-5">
              <DogImage
                src={initialDog.imageUrl}
                alt={initialDog.name}
                ratio="aspect-square"
                className="h-20 w-20 shrink-0 rounded-2xl"
              />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-clay-700">
                  Featured Dog in Need
                </span>
                <h3 className="font-display text-xl font-bold text-forest-900">{initialDog.name}</h3>
                <p className="text-xs text-forest-900/65">{initialDog.breed}</p>
                <Link
                  href={`/dogs/${initialDog.id}`}
                  className="mt-2 inline-block text-xs font-semibold text-forest-700 hover:text-clay-600 underline"
                >
                  View full adoption profile →
                </Link>
              </div>
            </Card>
          ) : null}

          <Card className="p-6">
            <h3 className="font-display text-xl font-semibold text-forest-900">
              Where Your Rand Goes
            </h3>
            <p className="mt-1 text-xs text-forest-900/65">
              PLF operates with transparent veterinary voucher redemption:
            </p>

            <ul className="mt-5 space-y-4">
              {[
                {
                  tier: "R 100",
                  title: "Vaccination Protection",
                  desc: "Covers a DHPP (5-in-1) plus Rabies vaccine administered at a registered clinic.",
                },
                {
                  tier: "R 250",
                  title: "Microchip & De-worming",
                  desc: "Permanent 15-digit ISO microchip registration on the South African National Pet Database.",
                },
                {
                  tier: "R 500",
                  title: "Pre-Handover Vet Voucher",
                  desc: "Complete pre-adoption checkup, tick/flea treatment, and signed veterinary health certificate.",
                },
                {
                  tier: "R 1 000",
                  title: "Sterilisation Surgery",
                  desc: "Subsidises spay/neuter operations for rescue dogs to curb the stray overpopulation crisis.",
                },
              ].map((item) => (
                <li key={item.tier} className="flex gap-3 text-sm">
                  <span className="flex h-8 w-16 shrink-0 items-center justify-center rounded-xl bg-forest-100 font-display text-xs font-bold text-forest-800">
                    {item.tier}
                  </span>
                  <div>
                    <h4 className="font-semibold text-forest-900">{item.title}</h4>
                    <p className="mt-0.5 text-xs text-forest-900/65 leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-forest-200 bg-forest-50 p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              <ShieldIcon className="h-5 w-5 text-forest-700" />
              Verified Partner Vet Clinics
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-forest-900/70">
              Donated funds are disbursed via digitally traceable PLF Vet Vouchers to certified clinics,
              including:
            </p>
            <ul className="mt-3 space-y-1.5 text-xs font-medium text-forest-900/80">
              <li>• Brooklyn Veterinary Clinic (Pretoria, Gauteng)</li>
              <li>• Fourways Animal Hospital (Johannesburg, Gauteng)</li>
              <li>• Constantiaberg Vet Clinic (Cape Town, Western Cape)</li>
              <li>• Umhlanga Vet Hospital (Durban, KwaZulu-Natal)</li>
              <li>• Summerstrand Animal Clinic (Gqeberha, Eastern Cape)</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Funds Breakdown */}
      <section className="mt-16">
        <SectionHeading
          eyebrow="Targeted Impact"
          title="Our Dedicated Animal Care Funds"
          description="You can direct your gift to the area of highest personal interest or let us allocate where the need is greatest."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DONATION_FUNDS.map((f) => {
            const fundStats = stats.funds[f.value];
            return (
              <div key={f.value} className="card flex flex-col justify-between p-6">
                <div>
                  <span className="chip border-forest-200 bg-forest-50 text-[10px] font-bold uppercase text-forest-800">
                    Specialized Fund
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-forest-900">{f.label}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-forest-900/70">{f.description}</p>
                </div>

                <div className="mt-5 border-t border-cream-200 pt-4 flex items-center justify-between text-xs">
                  <span className="text-forest-900/55">
                    {fundStats ? `${fundStats.count} gift${fundStats.count === 1 ? "" : "s"}` : "Accepting gifts"}
                  </span>
                  <span className="font-display font-semibold text-forest-900">
                    {fundStats ? rand(fundStats.cents) : "R 0"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Supporters Wall */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Community Wall"
            title="Recent Supporters & Dedications"
            description="Heartfelt thanks to everyone helping dogs find safe, healthy forever homes."
          />
        </div>

        {recentDonations.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentDonations.map((d) => (
              <div key={d.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-lg font-bold text-forest-800">
                    {rand(d.amountCents)}
                  </span>
                  <span className="chip text-[10px] uppercase font-semibold">
                    {fundLabel(d.fundAllocation).split(" ")[0]}
                  </span>
                </div>

                <p className="mt-2 text-xs font-semibold text-forest-900">
                  {d.isAnonymous ? "Anonymous Supporter" : d.donorName}
                </p>

                {d.listing ? (
                  <p className="mt-1 text-[11px] text-clay-700 font-medium">
                    Sponsoring <strong>{d.listing.name}</strong>
                  </p>
                ) : null}

                {d.message ? (
                  <p className="mt-2.5 flex-1 text-xs italic leading-relaxed text-forest-900/75 border-l-2 border-clay-400 pl-2">
                    &ldquo;{d.message}&rdquo;
                  </p>
                ) : null}

                <div className="mt-4 pt-3 border-t border-cream-100 flex items-center justify-between text-[10px] text-forest-900/50">
                  <span>{d.provider.split(" ")[0]}</span>
                  <span>{timeAgo(d.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="card mt-8 px-6 py-10 text-center text-sm text-forest-900/60">
            Be the first to donate to our veterinary fund!
          </p>
        )}
      </section>
    </div>
  );
}
