import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState, SectionHeading, Stat } from "@/components/ui";
import {
  adminApproveListingAction,
  adminRejectListingAction,
  adminStartReviewAction,
} from "@/lib/actions";
import {
  APPLICATION_STATUS,
  DOCUMENT_STATUS,
  DONATION_FUNDS,
  ESCROW_STATUS,
  LISTING_STATUS,
  fundLabel,
} from "@/lib/constants";
import { formatDateTime, rand, timeAgo } from "@/lib/format";
import {
  getAdminStats,
  getApplicationsForAdmin,
  getDonations,
  getDonationStats,
  getEscrowRows,
  getListingsByStatus,
  getPendingDocuments,
} from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "PLF admin console" };

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "listings", label: "Listing review" },
  { key: "applications", label: "Applications" },
  { key: "escrow", label: "Escrow" },
  { key: "documents", label: "Vet documents" },
  { key: "donations", label: "Donations & Funds" },
] as const;

type Tab = (typeof TABS)[number]["key"];

type SearchParams = Promise<{ tab?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireRole("admin");
  const { tab } = await searchParams;
  const active: Tab = TABS.some((t) => t.key === tab) ? (tab as Tab) : "overview";

  const [stats, pendingListings, otherListings, applications, escrowRows, documents, donationList, donationStats] =
    await Promise.all([
      getAdminStats(),
      getListingsByStatus(["pending_review"]),
      getListingsByStatus(["live", "reserved", "adopted", "rejected", "withdrawn"]),
      getApplicationsForAdmin(),
      getEscrowRows(),
      getPendingDocuments(),
      getDonations(150),
      getDonationStats(),
    ]);

  const openApplications = applications.filter((a) => ["submitted", "under_review"].includes(a.status));
  const activeCases = applications.filter((a) =>
    ["approved", "paid", "docs_pending", "handover_scheduled"].includes(a.status),
  );
  const documentsToVerify = documents.filter((row) => row.document.status === "uploaded");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="PLF admin console"
        title="Review, escrow and handover control"
        description="Everything on the platform flows through here: listing approvals, application screening, escrow status, vet document verification and payout release."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Listings awaiting review" value={String(stats.pendingListings)} tone="amber" />
        <Stat label="Applications to screen" value={String(stats.openApplications)} tone="blue" />
        <Stat label="Held in escrow" value={rand(stats.heldEscrowCents)} tone="clay" hint={`${activeCases.length} live cases`} />
        <Stat label="Paid out to rehomers" value={rand(stats.releasedCents)} tone="green" hint={`PLF fees earned ${rand(stats.feeCents)}`} />
        <Stat label="Dogs live" value={String(stats.liveListings)} />
        <Stat label="Adoptions completed" value={String(stats.completedAdoptions)} tone="violet" />
        <Stat label="Documents to verify" value={String(stats.docsPending)} tone={stats.docsPending ? "amber" : "slate"} />
        <Stat label="Registered rehomers" value={String(stats.rehomers)} />
        <Stat
          label="Vet & Rescue Donations"
          value={rand(stats.totalDonatedCents)}
          tone="green"
          hint={`${stats.totalDonationsCount} gifts received`}
        />
      </div>

      <nav className="mt-10 flex flex-wrap gap-2 border-b border-cream-200 pb-3">
        {TABS.map((item) => (
          <Link
            key={item.key}
            href={item.key === "overview" ? "/admin" : `/admin?tab=${item.key}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active === item.key
                ? "bg-forest-700 text-cream-50"
                : "bg-cream-100 text-forest-800 hover:bg-forest-100"
            }`}
          >
            {item.label}
            {item.key === "listings" && pendingListings.length ? (
              <span className="ml-2 rounded-full bg-clay-500 px-1.5 py-0.5 text-[10px] text-white">
                {pendingListings.length}
              </span>
            ) : null}
            {item.key === "applications" && openApplications.length ? (
              <span className="ml-2 rounded-full bg-clay-500 px-1.5 py-0.5 text-[10px] text-white">
                {openApplications.length}
              </span>
            ) : null}
            {item.key === "documents" && documentsToVerify.length ? (
              <span className="ml-2 rounded-full bg-clay-500 px-1.5 py-0.5 text-[10px] text-white">
                {documentsToVerify.length}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      {active === "overview" ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="card p-6">
            <h2 className="font-display text-lg font-semibold text-forest-900">Needs your attention</h2>
            <ul className="mt-4 space-y-3">
              {pendingListings.length ? (
                <li className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <span className="text-sm text-amber-900">
                    {pendingListings.length} listing{pendingListings.length === 1 ? "" : "s"} waiting for review
                  </span>
                  <Link href="/admin?tab=listings" className="btn-outline px-3 py-1.5 text-xs">Review</Link>
                </li>
              ) : null}
              {openApplications.length ? (
                <li className="flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                  <span className="text-sm text-sky-900">
                    {openApplications.length} application{openApplications.length === 1 ? "" : "s"} to screen
                  </span>
                  <Link href="/admin?tab=applications" className="btn-outline px-3 py-1.5 text-xs">Screen</Link>
                </li>
              ) : null}
              {documentsToVerify.length ? (
                <li className="flex items-center justify-between gap-3 rounded-xl border border-clay-300 bg-clay-100 px-4 py-3">
                  <span className="text-sm text-clay-700">
                    {documentsToVerify.length} vet document{documentsToVerify.length === 1 ? "" : "s"} to verify
                  </span>
                  <Link href="/admin?tab=documents" className="btn-outline px-3 py-1.5 text-xs">Verify</Link>
                </li>
              ) : null}
              {!pendingListings.length && !openApplications.length && !documentsToVerify.length ? (
                <li className="rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
                  Inbox zero – nothing waiting on a PLF admin right now.
                </li>
              ) : null}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="font-display text-lg font-semibold text-forest-900">Live adoption cases</h2>
            {activeCases.length ? (
              <ul className="mt-4 space-y-3">
                {activeCases.map((application) => (
                  <li key={application.id}>
                    <Link
                      href={`/admin/applications/${application.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 px-4 py-3 transition hover:border-forest-300 hover:bg-forest-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-forest-900">
                          {application.listing.name} · {application.adopter.fullName}
                        </span>
                        <span className="block text-xs text-forest-900/55">
                          Case #{application.id} · {timeAgo(application.createdAt)}
                        </span>
                      </span>
                      <StatusBadge
                        label={APPLICATION_STATUS[application.status]?.label ?? application.status}
                        tone={APPLICATION_STATUS[application.status]?.tone ?? "slate"}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-forest-900/60">No cases in flight.</p>
            )}
          </section>
        </div>
      ) : null}

      {active === "listings" ? (
        <section className="mt-8 space-y-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">Awaiting review</h2>
            {pendingListings.length ? (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {pendingListings.map(({ listing, rehomer }) => (
                  <article key={listing.id} className="card flex gap-4 p-4">
                    <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-square" className="h-24 w-24 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-semibold text-forest-900">{listing.name}</h3>
                      <p className="text-xs text-forest-900/60">
                        {listing.breed} · {listing.city}, {listing.province} · {rand(listing.priceCents)}
                      </p>
                      <p className="mt-1 text-xs text-forest-900/55">
                        Rehomer: {rehomer.fullName} ({rehomer.verified ? "verified" : "unverified"})
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <ActionForm action={adminApproveListingAction} submitLabel="Approve & publish" buttonClassName="w-full px-3 py-2 text-xs">
                          <input type="hidden" name="listingId" value={listing.id} />
                          <input name="note" className="input py-1.5 text-xs" placeholder="Optional note for the rehomer" />
                        </ActionForm>
                        <ActionForm action={adminRejectListingAction} submitLabel="Reject" submitVariant="danger" buttonClassName="w-full px-3 py-2 text-xs">
                          <input type="hidden" name="listingId" value={listing.id} />
                          <input name="note" className="input py-1.5 text-xs" placeholder="Reason (required)" required />
                        </ActionForm>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No listings waiting" description="New rehomer submissions land here for review." />
            )}
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">All listings</h2>
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-cream-200 bg-cream-50 text-[11px] uppercase tracking-wide text-forest-900/55">
                  <tr>
                    <th className="px-4 py-3">Dog</th>
                    <th className="px-4 py-3">Rehomer</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Listed</th>
                  </tr>
                </thead>
                <tbody>
                  {[...pendingListings, ...otherListings].map(({ listing, rehomer }) => {
                    const meta = LISTING_STATUS[listing.status];
                    return (
                      <tr key={listing.id} className="border-b border-cream-100 last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/dogs/${listing.id}`} className="font-semibold text-forest-900 hover:underline">
                          {listing.name}
                        </Link>
                        <span className="block text-xs text-forest-900/55">{listing.breed} · {listing.city}</span>
                      </td>
                      <td className="px-4 py-3 text-forest-900/75">
                        {rehomer.fullName}
                        {rehomer.verified ? (
                          <span className="ml-1.5 rounded-full bg-forest-100 px-1.5 py-0.5 text-[10px] font-semibold text-forest-800">
                            verified
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-forest-900/75 font-medium">{rand(listing.priceCents)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge label={meta?.label ?? listing.status} tone={meta?.tone ?? "slate"} />
                      </td>
                      <td className="px-4 py-3 text-xs text-forest-900/55">{timeAgo(listing.createdAt)}</td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {active === "applications" ? (
        <section className="mt-8 space-y-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">Awaiting a decision</h2>
            {openApplications.length ? (
              <div className="mt-4 space-y-3">
                {openApplications.map((application) => (
                  <article key={application.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <DogImage src={application.listing.imageUrl} alt={application.listing.name} ratio="aspect-square" className="h-14 w-14 rounded-xl" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-forest-900">
                          {application.adopter.fullName} → {application.listing.name}
                        </p>
                        <p className="truncate text-xs text-forest-900/60">
                          {application.homeType} · {application.experienceYears} yrs experience ·{" "}
                          {application.adopter.city} · {timeAgo(application.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        label={APPLICATION_STATUS[application.status]?.label ?? application.status}
                        tone={APPLICATION_STATUS[application.status]?.tone ?? "slate"}
                      />
                      {application.status === "submitted" ? (
                        <ActionForm action={adminStartReviewAction} submitLabel="Start review" submitVariant="outline" buttonClassName="px-3 py-2 text-xs">
                          <input type="hidden" name="applicationId" value={application.id} />
                        </ActionForm>
                      ) : null}
                      <Link href={`/admin/applications/${application.id}`} className="btn-primary px-4 py-2 text-xs">
                        Open case
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No applications waiting" description="New adopter applications appear here for screening." />
            )}
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">All applications</h2>
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-cream-200 bg-cream-50 text-[11px] uppercase tracking-wide text-forest-900/55">
                  <tr>
                    <th className="px-4 py-3">Case</th>
                    <th className="px-4 py-3">Dog</th>
                    <th className="px-4 py-3">Adopter</th>
                    <th className="px-4 py-3">Rehomer</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => {
                    const meta = APPLICATION_STATUS[application.status];
                    return (
                      <tr key={application.id} className="border-b border-cream-100 last:border-0">
                        <td className="px-4 py-3 font-mono text-xs text-forest-900/60">#{application.id}</td>
                        <td className="px-4 py-3 font-medium text-forest-900">{application.listing.name}</td>
                        <td className="px-4 py-3 text-forest-900/75">{application.adopter.fullName}</td>
                        <td className="px-4 py-3 text-forest-900/75">{application.rehomer.fullName}</td>
                        <td className="px-4 py-3">
                          <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link href={`/admin/applications/${application.id}`} className="btn-ghost px-3 py-1.5 text-xs">
                            Open →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {active === "escrow" ? (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold text-forest-900">Escrow ledger</h2>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-cream-200 bg-cream-50 text-[11px] uppercase tracking-wide text-forest-900/55">
                <tr>
                  <th className="px-4 py-3">Case</th>
                  <th className="px-4 py-3">Dog</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">PLF fee</th>
                  <th className="px-4 py-3">Rehomer payout</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {escrowRows.map((row) => {
                  const meta = ESCROW_STATUS[row.escrow.status];
                  return (
                    <tr key={row.escrow.id} className="border-b border-cream-100 last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/admin/applications/${row.escrow.applicationId}`} className="font-mono text-xs text-forest-800 hover:underline">
                          #{row.escrow.applicationId}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium text-forest-900">{row.listing.name}</td>
                      <td className="px-4 py-3 text-forest-900/80">{rand(row.escrow.amountCents)}</td>
                      <td className="px-4 py-3 text-forest-900/60">{rand(row.escrow.feeCents)}</td>
                      <td className="px-4 py-3 text-forest-900/80">{rand(row.escrow.payoutCents)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-forest-900/55">
                        {row.escrow.providerReference ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge label={meta?.label ?? row.escrow.status} tone={meta?.tone ?? "slate"} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!escrowRows.length ? (
              <p className="px-4 py-8 text-center text-sm text-forest-900/60">No escrow payments yet.</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {active === "documents" ? (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold text-forest-900">Vet clearance documents</h2>
          <div className="mt-4 space-y-3">
            {documents.length ? (
              documents.map((row) => {
                const meta = DOCUMENT_STATUS[row.document.status];
                return (
                  <article key={row.document.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-900">{row.document.title}</p>
                      <p className="truncate text-xs text-forest-900/60">
                        {row.document.fileName} · {row.listing.name} · uploaded by {row.uploader?.fullName ?? "rehomer"} ·{" "}
                        {timeAgo(row.document.createdAt)}
                      </p>
                      {row.document.reviewerNote ? (
                        <p className="mt-1 text-xs text-forest-900/55">PLF note: {row.document.reviewerNote}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge label={meta?.label ?? row.document.status} tone={meta?.tone ?? "slate"} />
                      <Link href={`/admin/applications/${row.application.id}`} className="btn-outline px-3 py-2 text-xs">
                        Open case
                      </Link>
                    </div>
                  </article>
                );
              })
            ) : (
              <EmptyState title="No documents uploaded yet" description="Vet clearance packs appear here once a rehomer redeems a voucher." />
            )}
          </div>
        </section>
      ) : null}

      {active === "donations" ? (
        <section className="mt-8 space-y-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">Fund Allocations & Balances</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {DONATION_FUNDS.map((f) => {
                const fData = donationStats.funds[f.value];
                return (
                  <div key={f.value} className="card p-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-forest-900/50">
                      {f.value.replace(/_/g, " ")}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-forest-900">{f.label}</h3>
                    <p className="mt-2 font-display text-2xl font-bold text-forest-800">
                      {fData ? rand(fData.cents) : "R 0"}
                    </p>
                    <p className="mt-1 text-xs text-forest-900/60">
                      {fData ? `${fData.count} donation${fData.count === 1 ? "" : "s"}` : "0 donations"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-forest-900">
                Donations Ledger ({donationList.length})
              </h2>
              <Link href="/donate" className="btn-primary px-3 py-1.5 text-xs">
                + New donation
              </Link>
            </div>

            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-cream-200 bg-cream-50 text-[11px] uppercase tracking-wide text-forest-900/55">
                  <tr>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Donor</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Fund</th>
                    <th className="px-4 py-3">Dog Sponsored</th>
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donationList.map((d) => (
                    <tr key={d.id} className="border-b border-cream-100 last:border-0">
                      <td className="px-4 py-3 font-mono text-xs text-forest-900/70">
                        {d.providerReference ?? `DON-${d.id}`}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-forest-900">
                          {d.isAnonymous ? "Anonymous" : d.donorName}
                        </span>
                        {d.donorEmail && !d.isAnonymous ? (
                          <span className="block text-[11px] text-forest-900/50">{d.donorEmail}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-bold text-forest-800">
                        {rand(d.amountCents)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="chip text-[10px]">{fundLabel(d.fundAllocation)}</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {d.listing ? (
                          <Link href={`/dogs/${d.listing.id}`} className="font-semibold text-forest-700 hover:underline">
                            {d.listing.name}
                          </Link>
                        ) : (
                          <span className="text-forest-900/40">General Fund</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-forest-900/70 max-w-[200px] truncate">
                        {d.message ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-forest-900/55">
                        {formatDateTime(d.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!donationList.length ? (
                <p className="px-4 py-8 text-center text-sm text-forest-900/60">No donations recorded yet.</p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
