import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/ApplyForm";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui";
import { LISTING_STATUS } from "@/lib/constants";
import { ageLabel, rand } from "@/lib/format";
import { getListingWithRehomer } from "@/lib/queries";
import { getSessionProfile } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export const metadata = { title: "Apply to adopt" };

export default async function ApplyPage({ params }: { params: Params }) {
  const { id } = await params;
  const row = await getListingWithRehomer(Number.parseInt(id, 10));
  if (!row) notFound();

  const { listing } = row;
  const viewer = await getSessionProfile();
  const status = LISTING_STATUS[listing.status] ?? LISTING_STATUS.live;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/dogs" className="hover:text-forest-800">Dogs</Link>
        <span>/</span>
        <Link href={`/dogs/${listing.id}`} className="hover:text-forest-800">{listing.name}</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">Apply</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-cream-200">
            <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-[4/3]" className="w-full" />
          </div>
          <Card>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-semibold text-forest-900">{listing.name}</h1>
                <p className="text-sm text-forest-900/65">{listing.breed}</p>
              </div>
              <StatusBadge label={status.label} tone={status.tone} />
            </div>
            <p className="mt-3 text-xs text-forest-900/60">{ageLabel(listing.ageMonths)}</p>
            <p className="mt-4 border-t border-cream-200 pt-4 text-sm text-forest-900/70">
              Adoption fee
              <span className="mt-1 block font-display text-2xl font-semibold text-forest-900">
                {rand(listing.priceCents)}
              </span>
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-forest-900/55">
              Payable into PLF escrow only if your application is approved. The rehomer is paid after handover.
            </p>
          </Card>
        </aside>

        <div>
          {!viewer ? (
            <Card className="max-w-xl">
              <h2 className="font-display text-xl font-semibold text-forest-900">Sign in to apply</h2>
              <p className="mt-2 text-sm text-forest-900/70">
                Applications are linked to an adopter profile so PLF can run the review, escrow and handover steps.
              </p>
              <Link href="/login" className="btn-primary mt-5">Sign in as an adopter</Link>
            </Card>
          ) : viewer.role !== "adopter" ? (
            <Card className="max-w-xl">
              <h2 className="font-display text-xl font-semibold text-forest-900">Adopter accounts only</h2>
              <p className="mt-2 text-sm text-forest-900/70">
                You are signed in as {viewer.role === "admin" ? "a PLF admin" : "a rehomer"}. Switch to an adopter
                account to submit an application.
              </p>
              <Link href="/login" className="btn-outline mt-5">Switch account</Link>
            </Card>
          ) : listing.status !== "live" ? (
            <Card className="max-w-xl">
              <h2 className="font-display text-xl font-semibold text-forest-900">Not available</h2>
              <p className="mt-2 text-sm text-forest-900/70">{status.hint ?? status.label}</p>
              <Link href="/dogs" className="btn-outline mt-5">Browse other dogs</Link>
            </Card>
          ) : viewer.id === listing.rehomerId ? (
            <Card className="max-w-xl">
              <h2 className="font-display text-xl font-semibold text-forest-900">This is your listing</h2>
              <p className="mt-2 text-sm text-forest-900/70">Rehomers cannot apply for their own dogs.</p>
              <Link href="/rehomer" className="btn-outline mt-5">Go to rehomer dashboard</Link>
            </Card>
          ) : (
            <Card>
              <h2 className="font-display text-2xl font-semibold text-forest-900">
                Apply to adopt {listing.name}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest-900/70">
                Tell PLF about your home. A case manager reviews the application, shares a summary with the rehomer
                and never hands over your phone number or email.
              </p>
              <div className="mt-6">
                <ApplyForm listing={listing} />
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
