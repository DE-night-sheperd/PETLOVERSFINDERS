import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { AdoptionTimeline } from "@/components/AdoptionTimeline";
import { DogImage } from "@/components/DogImage";
import { MessageThread } from "@/components/MessageThread";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, KeyValues } from "@/components/ui";
import { AdminWebhookTester } from "@/components/AdminWebhookTester";
import {
  adminApproveApplicationAction,
  adminCompleteHandoverAction,
  adminDeclineApplicationAction,
  adminRefundEscrowAction,
  adminScheduleHandoverAction,
  adminStartReviewAction,
  adminVerifyDocumentAction,
} from "@/lib/actions";
import {
  APPLICATION_STATUS,
  DOCUMENT_STATUS,
  DOC_TYPES,
  ESCROW_STATUS,
  VOUCHER_STATUS,
} from "@/lib/constants";
import { formatDateTime, rand, timeAgo } from "@/lib/format";
import { getCaseFile, messagesForViewer } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  return { title: `Case #${id}` };
}

export default async function AdminCasePage({ params }: { params: Params }) {
  await requireRole("admin");
  const { id } = await params;
  const caseFile = await getCaseFile(Number.parseInt(id, 10));
  if (!caseFile) notFound();

  const { application, listing, adopter, rehomer, escrow, voucher, documents, logs } = caseFile;
  const meta = APPLICATION_STATUS[application.status];
  const verifiedDocs = documents.filter((d) => d.status === "verified");
  const outstandingDocs = documents.filter((d) => d.status !== "verified");
  const requiredTypes = DOC_TYPES.map((d) => d.value);
  const missingTypes = requiredTypes.filter(
    (type) => !documents.some((d) => d.documentType === type && d.status === "verified"),
  );

  const decisionPending = ["submitted", "under_review"].includes(application.status);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/admin" className="hover:text-forest-800">Admin console</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">Case #{application.id}</span>
      </nav>

      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-square" className="h-20 w-20 rounded-2xl" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-forest-900">
                {listing.name} → {adopter.fullName}
              </h1>
              <p className="text-sm text-forest-900/65">
                {listing.breed} · {listing.city}, {listing.province} · opened {timeAgo(application.createdAt)}
              </p>
              <p className="mt-1 text-xs text-forest-900/55">
                Rehomer: {rehomer.fullName} ({rehomer.email}) · Adopter: {adopter.email} · {adopter.phone ?? "no phone"}
              </p>
            </div>
          </div>
          <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Decision / workflow actions */}
          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Case actions</h2>

            {decisionPending ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  {application.status === "submitted" ? (
                    <ActionForm action={adminStartReviewAction} submitLabel="Move to review" submitVariant="outline">
                      <input type="hidden" name="applicationId" value={application.id} />
                    </ActionForm>
                  ) : null}
                  <ActionForm
                    action={adminApproveApplicationAction}
                    submitLabel="Approve – issue escrow & voucher"
                    confirmMessage="Approve this application? An escrow instruction and vet voucher will be issued and the listing reserved."
                  >
                    <input type="hidden" name="applicationId" value={application.id} />
                    <label className="label" htmlFor="approve-note">Note for the parties (optional)</label>
                    <textarea id="approve-note" name="note" rows={2} className="input" />
                  </ActionForm>
                </div>
                <ActionForm action={adminDeclineApplicationAction} submitLabel="Decline application" submitVariant="danger">
                  <input type="hidden" name="applicationId" value={application.id} />
                  <label className="label" htmlFor="decline-note">Reason (required)</label>
                  <textarea id="decline-note" name="note" rows={2} className="input" required />
                </ActionForm>
              </div>
            ) : null}

            {application.status === "approved" ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  Approved – waiting for the adopter to pay <strong>{rand(escrow?.amountCents ?? listing.priceCents)}</strong>{" "}
                  into escrow. The PayFast ITN will book it automatically upon gateway settlement.
                </p>
                <AdminWebhookTester
                  applicationId={application.id}
                  amountCents={escrow?.amountCents ?? listing.priceCents}
                />
              </div>
            ) : null}

            {application.status === "paid" ? (
              <p className="mt-4 rounded-xl border border-clay-300 bg-clay-100 px-4 py-3 text-sm text-clay-700">
                Escrow held. Waiting for the rehomer to redeem voucher{" "}
                <span className="font-mono font-bold">{voucher?.code ?? "—"}</span> and upload the clearance pack.
              </p>
            ) : null}

            {application.status === "docs_pending" ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  {outstandingDocs.length} document{outstandingDocs.length === 1 ? "" : "s"} still to verify.
                  {missingTypes.length
                    ? ` Missing required clearance: ${missingTypes.join(", ")}.`
                    : " All document slots uploaded, review each document below."}
                </p>
                <ActionForm action={adminScheduleHandoverAction} submitLabel="Schedule handover" submitVariant="outline">
                  <input type="hidden" name="applicationId" value={application.id} />
                  <label className="label" htmlFor="handover-note">Handover details (date, venue, veterinary clinic)</label>
                  <textarea id="handover-note" name="note" rows={2} className="input" placeholder="e.g. Saturday 10:00, Fourways Animal Hospital with microchip scanner" />
                </ActionForm>
              </div>
            ) : null}

            {application.status === "handover_scheduled" ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 space-y-1">
                  <p className="font-semibold">
                    ✓ Handover scheduled and documents verified ({verifiedDocs.length} of {documents.length}).
                  </p>
                  <p className="text-xs text-sky-800/80">
                    Once the adopter physically receives {listing.name} and the microchip transfer is confirmed, click below to release the escrow payout of <strong>{rand(escrow?.payoutCents ?? 0)}</strong> to {rehomer.fullName}.
                  </p>
                </div>
                <ActionForm
                  action={adminCompleteHandoverAction}
                  submitLabel="Confirm handover & release payout"
                  confirmMessage="Confirm the handover took place? This releases the escrow payout to the rehomer and marks the adoption complete."
                >
                  <input type="hidden" name="applicationId" value={application.id} />
                  <label className="label" htmlFor="handover-done">Handover note &amp; confirmation (optional)</label>
                  <input id="handover-done" name="note" className="input" placeholder="e.g. Both parties attended, physical handover completed at Fourways clinic, microchip verified" />
                </ActionForm>
              </div>
            ) : null}

            {application.status === "completed" ? (
              <p className="mt-4 rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">
                Completed. {rand(escrow?.payoutCents ?? 0)} released to {rehomer.fullName} · PLF fee{" "}
                {rand(escrow?.feeCents ?? 0)}.
              </p>
            ) : null}

            {["declined", "cancelled"].includes(application.status) ? (
              <p className="mt-4 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-sm text-forest-900/70">
                This case is closed ({application.status}). {application.adminNote ?? ""}
              </p>
            ) : null}

            {escrow && escrow.status === "held" ? (
              <div className="mt-5 border-t border-cream-200 pt-5">
                <ActionForm action={adminRefundEscrowAction} submitLabel="Refund adopter & cancel case" submitVariant="danger">
                  <input type="hidden" name="applicationId" value={application.id} />
                  <label className="label" htmlFor="refund-note">Refund reason (required)</label>
                  <input id="refund-note" name="note" className="input" required />
                </ActionForm>
              </div>
            ) : null}
          </Card>

          {/* Application answers */}
          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Application</h2>
            <div className="mt-4">
              <KeyValues
                columns={3}
                items={[
                  { label: "Home type", value: application.homeType },
                  { label: "Secure yard", value: application.hasYard ? "Yes" : "No" },
                  { label: "Children", value: application.hasChildren ? "Yes" : "No" },
                  { label: "Other pets", value: application.hasOtherPets ? "Yes" : "No" },
                  { label: "Experience", value: `${application.experienceYears} years` },
                  { label: "Submitted", value: formatDateTime(application.createdAt) },
                ]}
              />
            </div>
            <p className="mt-4 whitespace-pre-line rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-sm leading-relaxed text-forest-900/75">
              {application.message}
            </p>
            {application.adminNote ? (
              <p className="mt-3 text-xs text-forest-900/60">
                <strong>PLF note:</strong> {application.adminNote}
              </p>
            ) : null}
          </Card>

          {/* Documents */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-forest-900">Vet clearance documents</h2>
              <span className="text-xs text-forest-900/55">
                {verifiedDocs.length}/{DOC_TYPES.length} verified
              </span>
            </div>
            {documents.length ? (
              <ul className="mt-4 space-y-3">
                {documents.map((doc) => {
                  const docMeta = DOCUMENT_STATUS[doc.status];
                  return (
                    <li key={doc.id} className="rounded-xl border border-cream-200 bg-cream-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-forest-900">{doc.title}</p>
                          <p className="truncate text-xs text-forest-900/60">
                            {doc.fileName} · uploaded by {doc.uploadedBy?.fullName ?? "rehomer"} ·{" "}
                            {timeAgo(doc.createdAt)}
                          </p>
                          {doc.reviewerNote ? (
                            <p className="mt-1 text-xs text-forest-900/60">Review note: {doc.reviewerNote}</p>
                          ) : null}
                        </div>
                        <StatusBadge label={docMeta?.label ?? doc.status} tone={docMeta?.tone ?? "slate"} />
                      </div>
                      {doc.status !== "verified" ? (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <ActionForm action={adminVerifyDocumentAction} submitLabel="Verify document" buttonClassName="w-full px-3 py-2 text-xs">
                            <input type="hidden" name="documentId" value={doc.id} />
                            <input type="hidden" name="decision" value="verified" />
                            <input name="note" className="input py-1.5 text-xs" placeholder="Optional note" />
                          </ActionForm>
                          <ActionForm action={adminVerifyDocumentAction} submitLabel="Reject & ask for re-upload" submitVariant="danger" buttonClassName="w-full px-3 py-2 text-xs">
                            <input type="hidden" name="documentId" value={doc.id} />
                            <input type="hidden" name="decision" value="rejected" />
                            <input name="note" className="input py-1.5 text-xs" placeholder="Reason (required)" required />
                          </ActionForm>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-forest-900/60">
                Nothing uploaded yet. Expected: {DOC_TYPES.map((d) => d.label).join(", ")}.
              </p>
            )}
          </Card>

          {/* Audit log */}
          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Audit trail</h2>
            {logs.length ? (
              <ul className="mt-4 space-y-3">
                {logs.map((log) => (
                  <li key={log.id} className="flex gap-3 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" />
                    <div>
                      <p className="text-forest-900">
                        <span className="font-mono text-xs uppercase tracking-wide text-forest-700">{log.action.replace(/_/g, " ")}</span>
                        {log.note ? <span className="text-forest-900/70"> — {log.note}</span> : null}
                      </p>
                      <p className="text-[11px] text-forest-900/50">
                        {log.actorRole} · {formatDateTime(log.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-forest-900/60">No admin actions recorded yet.</p>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Case thread</h2>
            <p className="mt-1 text-xs text-forest-900/60">
              All communication is routed through PLF. Choose who receives your reply.
            </p>
            <div className="mt-5">
              <MessageThread
                applicationId={application.id}
                viewerRole="admin"
                messages={messagesForViewer(caseFile, "admin")}
                canReply
              />
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Progress</h2>
            <div className="mt-5">
              <AdoptionTimeline application={application} />
            </div>
          </Card>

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
                    { label: "Amount held", value: rand(escrow.amountCents) },
                    { label: "PLF fee", value: rand(escrow.feeCents) },
                    { label: "Rehomer payout", value: rand(escrow.payoutCents) },
                    { label: "Provider", value: escrow.provider },
                    { label: "Reference", value: escrow.providerReference ?? "—" },
                    { label: "Captured", value: formatDateTime(escrow.paidAt) },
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
                    { label: "Issued", value: formatDateTime(voucher.issuedAt) },
                    { label: "Expires", value: formatDateTime(voucher.expiresAt) },
                    { label: "Redeemed", value: formatDateTime(voucher.redeemedAt) },
                  ]}
                />
              </div>
              <p className="mt-3 text-xs text-forest-900/70">{voucher.covers}</p>
            </Card>
          ) : null}

          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Parties</h2>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/50">Adopter</p>
                <p className="mt-1 font-medium text-forest-900">{adopter.fullName}</p>
                <p className="text-xs text-forest-900/60">
                  {adopter.email}
                  {adopter.phone ? ` · ${adopter.phone}` : ""}
                </p>
                <p className="text-xs text-forest-900/55">
                  {adopter.city}, {adopter.province}
                </p>
              </div>
              <div className="border-t border-cream-200 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/50">Rehomer</p>
                <p className="mt-1 font-medium text-forest-900">
                  {rehomer.fullName}
                  {rehomer.verified ? (
                    <span className="ml-2 rounded-full bg-forest-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-forest-800">
                      verified
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-forest-900/60">
                  {rehomer.email}
                  {rehomer.phone ? ` · ${rehomer.phone}` : ""}
                </p>
                <p className="text-xs text-forest-900/55">
                  {rehomer.city}, {rehomer.province}
                </p>
              </div>
              <div className="border-t border-cream-200 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/50">Listing</p>
                <Link href={`/dogs/${listing.id}`} className="mt-1 block font-medium text-forest-900 hover:underline">
                  {listing.name} · {rand(listing.priceCents)}
                </Link>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
