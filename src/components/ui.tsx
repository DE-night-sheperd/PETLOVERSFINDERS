import type { ReactNode } from "react";
import type { Tone } from "@/lib/constants";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`card p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow ? (
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-clay-600">{eyebrow}</p>
      ) : null}
      <h2 className="text-2xl font-semibold text-forest-900 sm:text-3xl">{title}</h2>
      {description ? <p className="mt-3 text-sm leading-relaxed text-forest-900/70">{description}</p> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "slate",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: Tone;
}) {
  const toneClass: Record<Tone, string> = {
    green: "bg-forest-100 text-forest-800",
    amber: "bg-amber-100 text-amber-900",
    red: "bg-red-100 text-red-800",
    slate: "bg-cream-100 text-forest-900",
    blue: "bg-sky-100 text-sky-900",
    clay: "bg-clay-100 text-clay-700",
    violet: "bg-violet-100 text-violet-900",
  };
  return (
    <div className="card p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/55">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-semibold text-forest-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-forest-900/60">{hint}</p> : null}
      <span className={`mt-3 block h-1 rounded-full ${toneClass[tone] ?? toneClass.slate}`} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <PawMark className="h-10 w-10 text-forest-200" />
      <h3 className="text-lg font-semibold text-forest-900">{title}</h3>
      {description ? <p className="max-w-md text-sm text-forest-900/65">{description}</p> : null}
      {action}
    </div>
  );
}

export function KeyValues({
  items,
  columns = 2,
}: {
  items: Array<{ label: string; value: ReactNode }>;
  columns?: 2 | 3;
}) {
  return (
    <dl className={`grid gap-x-6 gap-y-4 ${columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/50">{item.label}</dt>
          <dd className="mt-1 text-sm font-medium text-forest-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PawMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="7" cy="8" rx="2.1" ry="2.8" />
      <ellipse cx="12" cy="6" rx="2.1" ry="2.9" />
      <ellipse cx="17" cy="8" rx="2.1" ry="2.8" />
      <path d="M12 11c3.2 0 6 2.6 6 5.4 0 1.9-1.5 3-3.2 2.6-1.4-.3-2.2-.5-2.8-.5s-1.4.2-2.8.5C7.5 19.4 6 18.3 6 16.4 6 13.6 8.8 11 12 11Z" />
    </svg>
  );
}

export function ShieldIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M12 3 5 6v5.5c0 4.2 2.9 7.7 7 9.5 4.1-1.8 7-5.3 7-9.5V6l-7-3Z" strokeLinejoin="round" />
      <path d="m9.2 12.2 2 2 3.6-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
