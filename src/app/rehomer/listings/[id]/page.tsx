import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdoptionTimeline } from "@/components/AdoptionTimeline";
import { DocumentUpload } from "@/components/DocumentUpload";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, KeyValues, SectionHeading } from "@/components/ui";
import {
  APPLICATION_STATUS,
  DOCUMENT_STATUS,
  LISTING_STATUS,
  VOUCHER_STATUS,
  energyLabel,
  sexLabel,
  sizeLabel,
} from "@/lib/constants";
import { ageLabel, formatDateTime, rand, timeAgo } from "@/lib/format";
import { getApplicationsByRehomer, getCaseFile, getListingsByRehomer } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  return { title: `Listing #${id}` };
}

export default async function RehomerListingPage({ params }: { params: Params }) {
  const me = await requireRole("rehomer");
  const { id } = await params;
  const listingId = Number.parseInt(id, 10);

  const applications = (await getApplicationsByRehomer(me.id)).filter((a) => a.listing.id === listingId);
  const activeCase = applications[0] ? await getCaseFile(applications[0].id) : null;

  const listing =
    activeCase?.listing ?? (await getListingsByRehomer(me.id)).find((row) => row.id === listingId);
  if (!listing) notFound();

  const status = LISTING_STATUS[listing.status] ?? LISTING_STATUS.live;
  const canUpload = ["paid", "docs_pending", "handover_scheduled"].includes(activeCase?.application.status ?? "");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/rehomer" className="hover:text-forest-800">Rehomer dashboard</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">{listing.name}</span>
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
            <div className="mt-5">
              <KeyValues
                items={[
                  { label: "Sex", value: sexLabel(listing.sex) },
                  { label: "Age", value: ageLabel(listing.ageMonths) },
                  { label: "Size", value: sizeLabel(listing.size) },
                  { label: "Energy", value: energyLabel(listing.energy) },
                  { label: "Location", value: `${listing.city}, ${listing.province}` },
                  { label: "Adoption fee", value: rand(listing.priceCents) },
                ]}
              />
            </div>
            {listing.adminNote ? (
              <p className="mt-4 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs text-forest-900/70">
                <strong>PLF note:</strong> {listing.adminNote}
              </p>
            ) : null}
            {listing.status === "live" ? (
              <Link href={`/dogs/${listing.id}`} className="btn-outline mt-4 w-full">
                View public page
              </Link>
            ) : null}
          </Card>
        </aside>

        <div className="space-y-8">
          <section>
            <SectionHeading
              eyebrow={`${applications.length} application${applications.length === 1 ? "" : "s"} received`}
              title="Applications"
              description="Adopter identities and contact details stay with PLF. You see an anonymised summary and the case status."
            />
            <div className="mt-5 space-y-3">
              {applications.map((application) => {
                const meta = APPLICATION_STATUS[application.status];
                return (
                  <div key={application.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm font-semibold text-forest-900">
                        Applicant #{String(application.id).padStart(4, "0")}
                      </p>
                      <p className="text-xs text-forest-900/60">
                        {application.adopter.city}, {application.adopter.province} · {application.homeType} ·{" "}
                        {application.experienceYears} yrs experience · applied {timeAgo(application.createdAt)}
                      </p>
                    </div>
                    <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
                  </div>
                );
              })}
            </div>
          </section>

          {activeCase ? (
            <section className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="font-display text-lg font-semibold text-forest-900">Case progress</h2>
                <p className="mt-1 text-xs text-forest-900/60">
                  Application #{activeCase.application.id}
                </p>
                <div className="mt-5">
                  <AdoptionTimeline application={activeCase.application} />
                </div>
              </Card>

              <div className="space-y-6">
                {activeCase.voucher ? (
                  <Card className="border-clay-300 bg-clay-100">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-lg font-semibold text-forest-900">PLF vet voucher</h2>
                      <StatusBadge
                        label={VOUCHER_STATUS[activeCase.voucher.status]?.label ?? activeCase.voucher.status}
                        tone={VOUCHER_STATUS[activeCase.voucher.status]?.tone ?? "slate"}
                      />
                    </div>
                    <p className="mt-3 font-mono text-lg font-bold tracking-wider text-forest-900">
                      {activeCase.voucher.code}
                    </p>
                    <div className="mt-3">
                      <KeyValues
                        items={[
                          { label: "Practice", value: activeCase.voucher.vetPractice },
                          { label: "Where", value: activeCase.voucher.vetSuburb },
                          { label: "Issued", value: formatDateTime(activeCase.voucher.issuedAt) },
                          { label: "Valid until", value: formatDateTime(activeCase.voucher.expiresAt) },
                        ]}
                      />
                    </div>
                    <p className="mt-3 text-xs text-forest-900/70">{activeCase.voucher.covers}</p>
                  </Card>
                ) : null}

                <Card>
                  <h2 className="font-display text-lg font-semibold text-forest-900">Clearance documents</h2>
                  {activeCase.documents.length ? (
                    <ul className="mt-4 space-y-2">
                      {activeCase.documents.map((doc) => {
                        const meta = DOCUMENT_STATUS[doc.status];
                        return (
                          <li
                            key={doc.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-forest-900">{doc.title}</p>
                              <p className="truncate text-[11px] text-forest-900/55">{doc.fileName}</p>
                              {doc.reviewerNote ? (
                                <p className="mt-1 text-[11px] text-forest-900/60">PLF: {doc.reviewerNote}</p>
                              ) : null}
                            </div>
                            <StatusBadge label={meta?.label ?? doc.status} tone={meta?.tone ?? "slate"} />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-forest-900/60">
                      Nothing uploaded yet. Upload the certificates once the vet has seen {listing.name}.
                    </p>
                  )}

                  {canUpload ? (
                    <div className="mt-5 border-t border-cream-200 pt-5">
                      <DocumentUpload applicationId={activeCase.application.id} />
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs text-forest-900/60">
                      Uploads open once the adopter&apos;s deposit is held in escrow.
                    </p>
                  )}
                </Card>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}


