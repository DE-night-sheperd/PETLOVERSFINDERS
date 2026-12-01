import Link from "next/link";
import { PawMark, ShieldIcon } from "@/components/ui";
import { PLATFORM_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-forest-800 bg-forest-900 text-cream-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-50 text-forest-800">
              <PawMark className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-semibold">{PLATFORM_NAME}</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream-100/70">
            {PLATFORM_NAME} is South Africa&apos;s trusted middleman for dog rehoming. Listings are reviewed by PLF,
            adoption fees are held in escrow, and a vet voucher funds the pre-handover clearance before any dog
            changes hands.
          </p>
          <p className="mt-4 flex items-center gap-2 text-xs text-cream-100/60">
            <ShieldIcon className="h-4 w-4" />
            Rehomer contact details are never shown publicly – all communication is routed through PLF.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-clay-300">Adopters</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream-100/75">
            <li><Link href="/dogs" className="hover:text-cream-50">Browse available dogs</Link></li>
            <li><Link href="/#how-it-works" className="hover:text-cream-50">How escrow adoption works</Link></li>
            <li><Link href="/donate" className="font-semibold text-clay-300 hover:text-white">Donate to Vet Care Fund</Link></li>
            <li><Link href="/login" className="hover:text-cream-50">Sign in as an adopter</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-clay-300">Rehomers & PLF</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream-100/75">
            <li><Link href="/rehomer/new" className="hover:text-cream-50">List a dog for rehoming</Link></li>
            <li><Link href="/rehomer" className="hover:text-cream-50">Rehomer dashboard</Link></li>
            <li><Link href="/admin" className="hover:text-cream-50">PLF admin console</Link></li>
            <li><Link href="/api/dogs" className="hover:text-cream-50">Catalogue API</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-forest-800/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-cream-100/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {PLATFORM_NAME} (PLF). Demo build – PayFast sandbox escrow simulation.</p>
          <p>Prices in South African Rand (ZAR). PLF service fee 10% of the adoption fee.</p>
        </div>
      </div>
    </footer>
  );
}
