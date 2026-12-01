import Link from "next/link";
import { ListingForm } from "@/components/ListingForm";
import { Card, PawMark, ShieldIcon } from "@/components/ui";
import { getSessionProfile } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "List a dog" };

const CHECKLIST = [
  "You set the adoption price – PLF reviews it before the listing goes live.",
  "Your phone number and email are never shown to adopters or the public.",
  "Adopters apply through PLF; an admin screens every application.",
  "The fee is held in escrow and released to you after the handover is confirmed.",
  "A PLF vet voucher covers the pre-handover clearance, sterilisation check and vaccinations.",
];

export default async function NewListingPage() {
  const viewer = await getSessionProfile();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/rehomer" className="hover:text-forest-800">Rehomer dashboard</Link>
        <span>/</span>
        <span className="font-medium text-forest-800">New listing</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <Card>
          <h1 className="font-display text-2xl font-semibold text-forest-900">List a dog for rehoming</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest-900/70">
            Everything you add here is reviewed by a PLF admin. Listings go live only after approval, so add as much
            detail as you can.
          </p>

          {viewer && viewer.role !== "rehomer" ? (
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              You are signed in as {viewer.role}. Only rehomer accounts can submit listings –{" "}
              <Link href="/login" className="font-semibold underline">switch account</Link>.
            </p>
          ) : null}

          {!viewer ? (
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <Link href="/login" className="font-semibold underline">Sign in as a rehomer</Link> to submit a listing.
            </p>
          ) : null}

          <div className="mt-6">
            <ListingForm />
          </div>
        </Card>

        <aside className="space-y-4">
          <Card className="border-forest-200 bg-forest-50">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              <ShieldIcon className="h-5 w-5 text-forest-600" />
              What PLF does for you
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-forest-900/75">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex gap-2">
                  <PawMark className="mt-0.5 h-4 w-4 shrink-0 text-clay-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-forest-900">Pricing</h2>
            <p className="mt-2 text-sm text-forest-900/70">
              There is no fixed R400 default – you choose the adoption price between R250 and R25 000. PLF charges a
              10% service fee, deducted from the escrow payout.
            </p>
            <div className="mt-4 space-y-2 text-xs text-forest-900/65">
              <p className="flex justify-between border-b border-cream-200 pb-2">
                <span>Example: R1 500 fee</span>
                <span className="font-semibold text-forest-900">R1 500</span>
              </p>
              <p className="flex justify-between border-b border-cream-200 pb-2">
                <span>PLF service fee (10%)</span>
                <span className="font-semibold text-red-700">− R150</span>
              </p>
              <p className="flex justify-between">
                <span>Paid to you after handover</span>
                <span className="font-semibold text-forest-700">R1 350</span>
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
