import Link from "next/link";
import { notFound } from "next/navigation";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { KeyValues, PawMark, ShieldIcon } from "@/components/ui";
import {
  APPLICATION_STATUS,
  LISTING_STATUS,
  energyLabel,
  sexLabel,
  sizeLabel,
} from "@/lib/constants";
import { ageLabel, rand, timeAgo } from "@/lib/format";
import { getListingWithRehomer, getDonationsForDog } from "@/lib/queries";
import { getSessionProfile } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const row = await getListingWithRehomer(Number.parseInt(id, 10));
  return { title: row ? `${row.listing.name} – ${row.listing.breed}` : "Dog not found" };
}

export default async function DogDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const listingId = Number.parseInt(id, 10);
  const [row, dogDonations] = await Promise.all([
    getListingWithRehomer(listingId),
    getDonationsForDog(listingId),
  ]);
  if (!row) notFound();

  const { listing, rehomer } = row;
  const viewer = await getSessionProfile();
  const status = LISTING_STATUS[listing.status] ?? LISTING_STATUS.live;
  const available = listing.status === "live";

  const totalSponsoredCents = dogDonations.reduce((sum, d) => sum + d.amountCents, 0);

  const canApply =
    available && viewer?.role === "adopter" && viewer.id !== listing.rehomerId;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/dogs" className="hover:text-forest-800">Dogs</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">{listing.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-cream-200">
            <DogImage
              src={listing.imageUrl}
              alt={`${listing.name}, a ${listing.breed} in ${listing.city}`}
              ratio="aspect-[4/3]"
              className="w-full"
              sizes="(max-width: 1024px) 100vw, 640px"
            />
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-forest-900">About {listing.name}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-forest-900/75">{listing.description}</p>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-forest-900">Health & temperament</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { label: "Vaccinated", value: listing.vaccinated },
                { label: "Sterilised", value: listing.sterilised },
                { label: "Good with children", value: listing.goodWithKids },
                { label: "Good with other dogs", value: listing.goodWithDogs },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                    item.value ? "border-forest-200 bg-forest-50" : "border-cream-200 bg-cream-50"
                  }`}
                >
                  <span className="text-forest-900/70">{item.label}</span>
                  <span className={`font-semibold ${item.value ? "text-forest-700" : "text-forest-900/45"}`}>
                    {item.value ? "Yes" : "No"}
                  </span>
                </div>
              ))}
            </div>
            {listing.microchip ? (
              <p className="mt-4 text-xs text-forest-900/60">
                Microchip: <span className="font-mono font-semibold text-forest-800">{listing.microchip}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-semibold text-forest-900">{listing.name}</h1>
                <p className="mt-1 text-sm text-forest-900/65">{listing.breed}</p>
              </div>
              <StatusBadge label={status.label} tone={status.tone} />
            </div>

            {status.hint ? (
              <p className="mt-3 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs text-forest-900/65">
                {status.hint}
              </p>
            ) : null}

            <div className="mt-5 border-t border-cream-200 pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/55">Adoption fee</p>
              <p className="mt-1 font-display text-3xl font-semibold text-forest-900">{rand(listing.priceCents)}</p>
              <p className="mt-2 text-xs leading-relaxed text-forest-900/60">
                Set by the rehomer and reviewed by PLF. Paid into escrow – released to the rehomer only after the
                vet clearance is verified and the handover is done. PLF keeps a 10% service fee.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {canApply ? (
                <Link href={`/dogs/${listing.id}/apply`} className="btn-primary w-full py-3">
                  Apply to adopt {listing.name}
                </Link>
              ) : available ? (
                viewer ? (
                  <button type="button" disabled className="btn-primary w-full py-3 opacity-60">
                    {viewer.role === "rehomer" ? "Rehomers cannot apply" : "Admins cannot apply"}
                  </button>
                ) : (
                  <Link href="/login" className="btn-primary w-full py-3">
                    Sign in to apply
                  </Link>
                )
              ) : (
                <button type="button" disabled className="btn-primary w-full py-3 opacity-60">
                  Not available right now
                </button>
              )}

              {viewer?.role === "adopter" && available ? (
                <p className="text-center text-[11px] text-forest-900/55">
                  Your application goes to the PLF case manager, not directly to the rehomer.
                </p>
              ) : null}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-forest-900">Quick facts</h2>
            <div className="mt-4">
              <KeyValues
                items={[
                  { label: "Sex", value: sexLabel(listing.sex) },
                  { label: "Age", value: ageLabel(listing.ageMonths) },
                  { label: "Size", value: sizeLabel(listing.size) },
                  { label: "Energy", value: energyLabel(listing.energy) },
                  { label: "Location", value: `${listing.city}, ${listing.province}` },
                  { label: "Listed", value: timeAgo(listing.createdAt) },
                ]}
              />
            </div>
          </div>

          <div className="card border-clay-300 bg-clay-50/80 p-6">
            <div className="flex items-start justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
                <PawMark className="h-5 w-5 text-clay-600" />
                Sponsor {listing.name}&apos;s Vet Care
              </h2>
              {totalSponsoredCents > 0 ? (
                <span className="rounded-full bg-clay-500 px-2.5 py-0.5 text-xs font-bold text-white">
                  {rand(totalSponsoredCents)} raised
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-forest-900/75">
              Can&apos;t adopt right now? You can help cover {listing.name}&apos;s veterinary clearance,
              vaccinations and health certificate.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/donate?dogId=${listing.id}`}
                className="btn-clay w-full py-2.5 text-xs font-semibold shadow-sm"
              >
                Sponsor {listing.name} (from R 100)
              </Link>
            </div>
            {dogDonations.length > 0 ? (
              <div className="mt-4 border-t border-clay-200 pt-3">
                <p className="text-[11px] font-semibold text-forest-900/60 uppercase tracking-wide">
                  Recent Sponsors
                </p>
                <div className="mt-2 space-y-1.5">
                  {dogDonations.slice(0, 3).map((d) => (
                    <div key={d.id} className="flex items-center justify-between text-xs text-forest-900/75">
                      <span>{d.isAnonymous ? "Kind Supporter" : d.donorName}</span>
                      <span className="font-semibold text-forest-800">{rand(d.amountCents)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="card border-forest-200 bg-forest-50 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              <ShieldIcon className="h-5 w-5 text-forest-600" />
              Rehoming through PLF
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-forest-900/75">
              <li className="flex gap-2">
                <PawMark className="mt-0.5 h-4 w-4 shrink-0 text-clay-500" />
                The rehomer is {rehomer.verified ? "a PLF-verified" : "a"} member based in {rehomer.city},{" "}
                {rehomer.province}.
              </li>
              <li className="flex gap-2">
                <PawMark className="mt-0.5 h-4 w-4 shrink-0 text-clay-500" />
                Contact details are never published. PLF coordinates every step.
              </li>
              <li className="flex gap-2">
                <PawMark className="mt-0.5 h-4 w-4 shrink-0 text-clay-500" />
                A PLF vet voucher covers the pre-handover clearance for {listing.name}.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold text-forest-900">What happens after you apply</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(APPLICATION_STATUS)
            .filter((meta) => !["Declined", "Cancelled"].includes(meta.label))
            .slice(0, 6)
            .map((meta, index) => (
              <li key={meta.label} className="card flex items-start gap-3 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-forest-900">{meta.label}</p>
                  {meta.hint ? <p className="mt-1 text-xs text-forest-900/60">{meta.hint}</p> : null}
                </div>
              </li>
            ))}
        </ol>
      </section>
    </div>
  );
}
