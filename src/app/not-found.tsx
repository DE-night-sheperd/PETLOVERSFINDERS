import Link from "next/link";
import { PawMark } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
        <PawMark className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-clay-600">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-forest-900">
        That page ran off the leash
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-forest-900/70">
        The listing may have been adopted, withdrawn, or the link is out of date. Browse the current catalogue or head
        back to your dashboard.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dogs" className="btn-primary">Browse dogs</Link>
        <Link href="/" className="btn-outline">Back home</Link>
      </div>
    </div>
  );
}
