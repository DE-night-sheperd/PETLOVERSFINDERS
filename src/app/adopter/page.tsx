import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState, SectionHeading } from "@/components/ui";
import { withdrawApplicationAction } from "@/lib/actions";
import { APPLICATION_STATUS } from "@/lib/constants";
import { rand, timeAgo } from "@/lib/format";
import { getApplicationsByAdopter } from "@/lib/queries";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "My applications" };

export default async function AdopterDashboard() {
  const me = await requireRole("adopter");
  const applications = await getApplicationsByAdopter(me.id);

  const inProgress = applications.filter((a) =>
    ["submitted", "under_review", "approved", "paid", "docs_pending", "handover_scheduled"].includes(a.status),
  );
  const awaitingPayment = applications.filter((a) => a.status === "approved");
  const completed = applications.filter((a) => a.status === "completed");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow={`Adopter · ${me.city ?? ""}, ${me.province ?? ""}`}
          title={`Hi ${me.fullName.split(" ")[0]}, here are your adoption cases`}
          description="Every application is handled by a PLF case manager. Your deposit is held in escrow and only released to the rehomer after the handover is confirmed."
        />
        <Link href="/dogs" className="btn-primary">Browse dogs</Link>
      </div>

      {awaitingPayment.length ? (
        <div className="mt-8 rounded-2xl border border-clay-300 bg-clay-100 p-5">
          <h2 className="font-display text-lg font-semibold text-forest-900">Action needed</h2>
          <ul className="mt-3 space-y-2">
            {awaitingPayment.map((application) => (
              <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3">
                <p className="text-sm text-forest-900">
                  Your application for <strong>{application.listing.name}</strong> was approved. Pay{" "}
                  <strong>{rand(application.escrow?.amountCents ?? application.listing.priceCents)}</strong> into escrow to
                  secure the adoption.
                </p>
                <Link href={`/checkout/${application.id}`} className="btn-clay px-4 py-2 text-xs">
                  Pay deposit
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-forest-900">In progress ({inProgress.length})</h2>
        {inProgress.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {inProgress.map((application) => {
              const meta = APPLICATION_STATUS[application.status];
              return (
                <article key={application.id} className="card flex gap-4 p-4">
                  <DogImage
                    src={application.listing.imageUrl}
                    alt={application.listing.name}
                    ratio="aspect-square"
                    className="h-24 w-24 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold text-forest-900">
                          {application.listing.name}
                        </h3>
                        <p className="truncate text-xs text-forest-900/60">
                          {application.listing.breed} · {application.listing.city}
                        </p>
                      </div>
                      <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
                    </div>
                    {meta?.hint ? <p className="mt-2 text-xs text-forest-900/60">{meta.hint}</p> : null}
                    <p className="mt-2 text-[11px] text-forest-900/50">
                      Applied {timeAgo(application.createdAt)} · fee {rand(application.listing.priceCents)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link href={`/adopter/applications/${application.id}`} className="btn-outline px-4 py-2 text-xs">
                        Open case
                      </Link>
                      {application.status === "approved" ? (
                        <Link href={`/checkout/${application.id}`} className="btn-clay px-4 py-2 text-xs">
                          Pay escrow deposit
                        </Link>
                      ) : null}
                      {["submitted", "under_review", "approved"].includes(application.status) ? (
                        <ActionForm
                          action={withdrawApplicationAction}
                          submitLabel="Withdraw"
                          submitVariant="danger"
                          buttonClassName="px-3 py-2 text-xs"
                          confirmMessage="Withdraw this application?"
                        >
                          <input type="hidden" name="applicationId" value={application.id} />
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
            title="No adoption cases in progress"
            description="Browse the catalogue and apply for a dog. PLF reviews every application before anything is paid."
            action={<Link href="/dogs" className="btn-primary mt-2">Find a dog</Link>}
          />
        )}
      </section>

      {applications.length > inProgress.length ? (
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-forest-900">History</h2>
          <ul className="mt-4 space-y-3">
            {applications
              .filter((a) => !inProgress.includes(a))
              .map((application) => {
                const meta = APPLICATION_STATUS[application.status];
                return (
                  <li key={application.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <DogImage
                        src={application.listing.imageUrl}
                        alt={application.listing.name}
                        ratio="aspect-square"
                        className="h-12 w-12 rounded-xl"
                      />
                      <div>
                        <p className="text-sm font-semibold text-forest-900">{application.listing.name}</p>
                        <p className="text-xs text-forest-900/60">
                          {application.listing.breed} · applied {timeAgo(application.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {application.status === "completed" ? (
                        <span className="text-xs font-semibold text-forest-700">
                          {rand(application.escrow?.amountCents ?? 0)} released
                        </span>
                      ) : null}
                      <StatusBadge label={meta?.label ?? application.status} tone={meta?.tone ?? "slate"} />
                      <Link href={`/adopter/applications/${application.id}`} className="btn-ghost px-3 py-2 text-xs">
                        View
                      </Link>
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ) : null}

      {completed.length ? (
        <p className="mt-8 text-xs text-forest-900/50">
          {completed.length} completed adoption{completed.length === 1 ? "" : "s"} – thank you for rehoming through PLF.
        </p>
      ) : null}
    </div>
  );
}
