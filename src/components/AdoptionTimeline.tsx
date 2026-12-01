import type { Application } from "@/db/schema";

const STEPS = [
  {
    key: "apply",
    title: "Application submitted",
    detail: "Adopter applies through PLF – the rehomer never sees contact details.",
  },
  {
    key: "approve",
    title: "PLF approves the home",
    detail: "An admin reviews the application and issues the escrow instruction and vet voucher.",
  },
  {
    key: "pay",
    title: "Deposit paid into escrow",
    detail: "PayFast notifies PLF; funds are held, never paid directly to the rehomer.",
  },
  {
    key: "vet",
    title: "Pre-handover vet clearance",
    detail: "The rehomer redeems the voucher and uploads the clearance documents.",
  },
  {
    key: "handover",
    title: "Handover scheduled",
    detail: "PLF verifies the document pack and coordinates the handover with both parties.",
  },
  {
    key: "done",
    title: "Completed & funds released",
    detail: "After handover PLF releases the adoption fee to the rehomer, minus the 10% service fee.",
  },
] as const;

const STATUS_STEP: Record<string, number> = {
  submitted: 1,
  under_review: 1,
  declined: 1,
  cancelled: 1,
  approved: 2,
  paid: 3,
  docs_pending: 4,
  handover_scheduled: 5,
  completed: 6,
};

export function AdoptionTimeline({ application }: { application: Application }) {
  const current = STATUS_STEP[application.status] ?? 1;
  const failed = application.status === "declined" || application.status === "cancelled";

  return (
    <ol className="space-y-1">
      {STEPS.map((step, index) => {
        const stepNumber = index + 1;
        const done = !failed && stepNumber < current;
        const active = !failed && stepNumber === current;
        return (
          <li key={step.key} className="relative flex gap-4 pb-5 last:pb-0">
            {index < STEPS.length - 1 ? (
              <span
                className={`absolute left-[13px] top-7 h-full w-px ${
                  done ? "bg-forest-500" : "bg-cream-200"
                }`}
                aria-hidden="true"
              />
            ) : null}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                done
                  ? "border-forest-500 bg-forest-500 text-cream-50"
                  : active
                    ? "border-clay-500 bg-clay-100 text-clay-700"
                    : "border-cream-300 bg-white text-forest-900/40"
              }`}
            >
              {done ? "✓" : stepNumber}
            </span>
            <div className="pt-0.5">
              <p
                className={`text-sm font-semibold ${
                  active ? "text-clay-700" : done ? "text-forest-800" : "text-forest-900/45"
                }`}
              >
                {step.title}
                {active ? <span className="ml-2 text-[10px] uppercase tracking-wide">current</span> : null}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-forest-900/60">{step.detail}</p>
            </div>
          </li>
        );
      })}
      {failed ? (
        <li className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          This case was {application.status}. Escrow funds are refunded to the adopter whenever a payment was captured.
        </li>
      ) : null}
    </ol>
  );
}
