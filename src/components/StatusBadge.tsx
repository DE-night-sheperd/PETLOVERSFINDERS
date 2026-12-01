import type { Tone } from "@/lib/constants";

const TONES: Record<Tone, string> = {
  green: "border-forest-200 bg-forest-100 text-forest-800",
  amber: "border-amber-200 bg-amber-100 text-amber-900",
  red: "border-red-200 bg-red-100 text-red-800",
  slate: "border-slate-200 bg-slate-100 text-slate-700",
  blue: "border-sky-200 bg-sky-100 text-sky-900",
  clay: "border-clay-300 bg-clay-100 text-clay-700",
  violet: "border-violet-200 bg-violet-100 text-violet-900",
};

const DOTS: Record<Tone, string> = {
  green: "bg-forest-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  slate: "bg-slate-400",
  blue: "bg-sky-500",
  clay: "bg-clay-500",
  violet: "bg-violet-500",
};

export function StatusBadge({
  label,
  tone = "slate",
  className = "",
}: {
  label: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${TONES[tone]} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />
      {label}
    </span>
  );
}
