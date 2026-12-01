import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState, SectionHeading, Stat } from "@/components/ui";
import { withdrawListingAction } from "@/lib/actions";
import { APPLICATION_STATUS, LISTING_STATUS, labelFor } from "@/lib/constants";
import { rand, timeAgo } from "@/lib/format";
import { getApplicationsByRehomer, getListingsByRehomer } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "Rehomer dashboard" };

export default async function RehomerDashboard() {
  const me = await requireRole("rehomer");
  const [listings, applications] = await Promise.all([
    getListingsByRehomer(me.id),
    getApplicationsByRehomer(me.id),
  ]);

  const heldForMe = applications
    .filter((a) => a.escrow?.status === "held")
    .reduce((total, a) => total + (a.escrow?.payoutCents ?? 0), 0);
  const paidOut = applications
    .filter((a) => a.escrow?.status === "released")
    .reduce((total, a) => total + (a.escrow?.payoutCents ?? 0), 0);
  const openApplications = applications.filter((a) =>
    ["submitted", "under_review", "approved", "paid", "docs_pending", "handover_scheduled"].includes(a.status),
  );
  const vetTasks = applications.filter((a) => a.status === "paid" || a.status === "docs_pending");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow={`Rehomer · ${me.city ?? ""}, ${me.province ?? ""}`}
          title={`Molo, ${me.fullName.split(" ")[0]}`}
          description="List dogs, set your own adoption price and complete the pre-handover vet clearance. PLF handles adopter screening, payments and the handover."
        />
        <Link href="/rehomer/new" className="btn-primary">+ List a dog</Link>
      </div>

      {me.verified ? null : (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Your rehomer profile is not verified yet. Listings can still be submitted, but PLF prioritises verified
          members in review.
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="My listings" value={String(listings.length)} hint={`${listings.filter((l) => l.status === "live").length} live`} />
        <Stat label="Open applications" value={String(openApplications.length)} tone="blue" />
        <Stat label="Held for me in escrow" value={rand(heldForMe)} tone="clay" hint="Paid out after handover" />
        <Stat label="Paid out to date" value={rand(paidOut)} tone="green" />
      </div>

      {vetTasks.length ? (
        <section className="mt-10 rounded-2xl border border-clay-300 bg-clay-100 p-6">
          <h2 className="font-display text-lg font-semibold text-forest-900">Vet clearance tasks</h2>
          <p className="mt-1 text-xs text-forest-900/70">
            A deposit is in escrow for these adoptions. Take the dog to the allocated vet practice with your PLF
            voucher and upload the certificates.
          </p>
          <ul className="mt-4 space-y-3">
            {vetTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-clay-300/70 bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <DogImage
                    src={task.listing.imageUrl}
                    alt={task.listing.name}
                    ratio="aspect-square"
                    className="h-12 w-12 rounded-xl"
                  />
                  <div>
                    <p className="text-sm font-semibold text-forest-900">{task.listing.name}</p>
                    <p className="text-xs text-forest-900/60">
                      Application #{task.id} · {labelFor(APPLICATION_STATUS, task.status)}
                    </p>
                  </div>
                </div>
                <Link href={`/rehomer/listings/${task.listing.id}`} className="btn-clay px-4 py-2 text-xs">
                  Open case
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-forest-900">My listings</h2>
        {listings.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => {
              const status = LISTING_STATUS[listing.status] ?? LISTING_STATUS.live;
              const listingApps = applications.filter((a) => a.listing.id === listing.id);
              return (
                <article key={listing.id} className="card flex flex-col overflow-hidden">
                  <div className="relative">
                    <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-[16/10]" />
                    <div className="absolute left-3 top-3">
                      <StatusBadge label={status.label} tone={status.tone} className="bg-white/90" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-forest-900">{listing.name}</h3>
                        <p className="text-xs text-forest-900/60">
                          {listing.breed} · {listing.city}
                        </p>
                      </div>
                      <p className="font-display text-lg font-semibold text-forest-900">
                        {rand(listing.priceCents)}
                      </p>
                    </div>

                    {listing.adminNote ? (
                      <p className="rounded-lg border border-cream-200 bg-cream-50 px-3 py-2 text-[11px] text-forest-900/70">
                        <strong>PLF note:</strong> {listing.adminNote}
                      </p>
                    ) : null}

                    <p className="text-xs text-forest-900/60">
                      {listingApps.length} application{listingApps.length === 1 ? "" : "s"} · listed{" "}
                      {timeAgo(listing.createdAt)}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      <Link href={`/rehomer/listings/${listing.id}`} className="btn-outline px-4 py-2 text-xs">
                        Manage
                      </Link>
                      {listing.status === "live" ? (
                        <Link href={`/dogs/${listing.id}`} className="btn-ghost px-3 py-2 text-xs">
                          Public page
                        </Link>
                      ) : null}
                      {["pending_review", "live", "rejected"].includes(listing.status) ? (
                        <ActionForm
                          action={withdrawListingAction}
                          submitLabel="Withdraw"
                          submitVariant="danger"
                          buttonClassName="px-3 py-2 text-xs"
                          confirmMessage={`Withdraw ${listing.name} from the catalogue?`}
                        >
                          <input type="hidden" name="listingId" value={listing.id} />
                        </ActionForm>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="You have not listed a dog yet"
            description="Create your first listing – PLF reviews it and publishes it to the public catalogue."
            action={<Link href="/rehomer/new" className="btn-primary mt-2">List a dog</Link>}
          />
        )}
      </section>
    </div>
  );
}
