import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { AdoptionTimeline } from "@/components/AdoptionTimeline";
import { DogImage } from "@/components/DogImage";
import { MessageThread } from "@/components/MessageThread";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, KeyValues } from "@/components/ui";
import { withdrawApplicationAction } from "@/lib/actions";
import { APPLICATION_STATUS, DOCUMENT_STATUS, ESCROW_STATUS, VOUCHER_STATUS } from "@/lib/constants";
import { formatDateTime, rand, timeAgo } from "@/lib/format";
import { getCaseFile, messagesForViewer } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AdopterCasePage({ params }: { params: Params }) {
  const me = await requireRole("adopter");
  const { id } = await params;
  const caseFile = await getCaseFile(Number.parseInt(id, 10));
  if (!caseFile) notFound();
  if (caseFile.application.adopterId !== me.id) redirect("/adopter");

  const { application, listing, escrow, voucher, documents } = caseFile;
  const meta = APPLICATION_STATUS[application.status];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/adopter" className="hover:text-forest-800">My applications</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">Case #{application.id}</span>
      </nav>

      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-square" className="h-20 w-20 rounded-2xl" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-forest-900">
                Adopting {listing.name}
              </h1>
              <p className="text-sm text-forest-900/65">
                {listing.breed} · {listing.city}, {listing.province} · applied {timeAgo(application.createdAt)}
              </p>
              <p className="mt-1 text-xs text-forest-900/55">
                Rehomer contact details are withheld – the PLF case manager coordinates everything.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
            {["submitted", "under_review", "approved"].includes(application.status) ? (
              <ActionForm
                action={withdrawApplicationAction}
                submitLabel="Withdraw application"
                submitVariant="danger"
                buttonClassName="px-3 py-2 text-xs"
                confirmMessage="Withdraw this application?"
              >
                <input type="hidden" name="applicationId" value={application.id} />
              </ActionForm>
            ) : null}
          </div>
        </div>
        {meta?.hint ? (
          <p className="mt-4 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs text-forest-900/70">
            {meta.hint}
          </p>
        ) : null}
        {application.status === "approved" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-clay-300 bg-clay-100 px-4 py-3">
            <p className="text-sm text-forest-900">
              Pay <strong>{rand(escrow?.amountCents ?? listing.priceCents)}</strong> into escrow to secure this adoption.
            </p>
            <Link href={`/checkout/${application.id}`} className="btn-clay px-4 py-2 text-xs">
              Go to secure checkout
            </Link>
          </div>
        ) : null}
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Case timeline</h2>
            <div className="mt-5">
              <AdoptionTimeline application={application} />
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Messages with PLF</h2>
            <p className="mt-1 text-xs text-forest-900/60">
              Updates from your case manager and the rehomer appear here – never as direct contact.
            </p>
            <div className="mt-5">
              <MessageThread
                applicationId={application.id}
                viewerRole="adopter"
                messages={messagesForViewer(caseFile, "adopter")}
                canReply={[
                  "submitted",
                  "under_review",
                  "approved",
                  "paid",
                  "docs_pending",
                  "handover_scheduled",
                ].includes(application.status)}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {escrow ? (
            <Card>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-forest-900">Escrow</h2>
                <StatusBadge
                  label={ESCROW_STATUS[escrow.status]?.label ?? escrow.status}
                  tone={ESCROW_STATUS[escrow.status]?.tone ?? "slate"}
                />
              </div>
              <div className="mt-4">
                <KeyValues
                  items={[
                    { label: "Amount", value: rand(escrow.amountCents) },
                    { label: "Provider", value: escrow.provider },
                    { label: "Reference", value: escrow.providerReference ?? "—" },
                    { label: "Paid", value: formatDateTime(escrow.paidAt) },
                    { label: "Released", value: formatDateTime(escrow.releasedAt) },
                  ]}
                />
              </div>
            </Card>
          ) : null}

          {voucher ? (
            <Card className="border-forest-200 bg-forest-50">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-forest-900">Vet voucher</h2>
                <StatusBadge
                  label={VOUCHER_STATUS[voucher.status]?.label ?? voucher.status}
                  tone={VOUCHER_STATUS[voucher.status]?.tone ?? "slate"}
                />
              </div>
              <p className="mt-3 font-mono text-base font-bold tracking-wider text-forest-900">{voucher.code}</p>
              <div className="mt-3">
                <KeyValues
                  items={[
                    { label: "Practice", value: voucher.vetPractice },
                    { label: "Where", value: voucher.vetSuburb },
                    { label: "Valid until", value: formatDateTime(voucher.expiresAt) },
                  ]}
                />
              </div>
              <p className="mt-3 text-xs text-forest-900/70">{voucher.covers}</p>
            </Card>
          ) : null}

          {documents.length ? (
            <Card>
              <h2 className="font-display text-lg font-semibold text-forest-900">Vet clearance pack</h2>
              <ul className="mt-4 space-y-2">
                {documents.map((doc) => {
                  const docMeta = DOCUMENT_STATUS[doc.status];
                  return (
                    <li key={doc.id} className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3">
                      <span className="min-w-0 truncate text-sm text-forest-900">{doc.title}</span>
                      <StatusBadge label={docMeta?.label ?? doc.status} tone={docMeta?.tone ?? "slate"} />
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}

          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Your application</h2>
            <div className="mt-4">
              <KeyValues
                items={[
                  { label: "Home type", value: application.homeType },
                  { label: "Secure yard", value: application.hasYard ? "Yes" : "No" },
                  { label: "Children at home", value: application.hasChildren ? "Yes" : "No" },
                  { label: "Other pets", value: application.hasOtherPets ? "Yes" : "No" },
                  { label: "Experience", value: `${application.experienceYears} years` },
                ]}
              />
            </div>
            <p className="mt-4 whitespace-pre-line rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs leading-relaxed text-forest-900/70">
              {application.message}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
