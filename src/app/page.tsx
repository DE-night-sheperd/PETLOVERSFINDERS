import Link from "next/link";
import { DogCard } from "@/components/DogCard";
import { DogImage } from "@/components/DogImage";
import { PawMark, SectionHeading, ShieldIcon } from "@/components/ui";
import { getAdminStats, searchListings } from "@/lib/queries";
import { rand } from "@/lib/format";

export const dynamic = "force-dynamic";

const HERO_IMAGE =
  "https://images.pexels.com/photos/16614830/pexels-photo-16614830.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200";

const FLOW = [
  {
    step: "01",
    title: "Rehomer lists the dog",
    body: "Set your own adoption price, add health details and photos. Nothing goes public until PLF reviews it.",
  },
  {
    step: "02",
    title: "PLF reviews the listing",
    body: "An admin checks the details and price, then publishes it to the catalogue with the rehomer's contact hidden.",
  },
  {
    step: "03",
    title: "Adopter applies",
    body: "Adopters answer questions about their home. Applications land with PLF – never directly with the rehomer.",
  },
  {
    step: "04",
    title: "Approval, escrow & voucher",
    body: "PLF approves a home, issues a signed escrow instruction and a vet voucher for the pre-handover clearance.",
  },
  {
    step: "05",
    title: "Vet clearance verified",
    body: "The rehomer redeems the voucher and uploads the certificates. PLF verifies every document.",
  },
  {
    step: "06",
    title: "Handover & payout",
    body: "Once the handover is confirmed, PLF releases the adoption fee to the rehomer minus the 10% service fee.",
  },
];

const PROMISES = [
  {
    title: "No direct contact",
    body: "Rehomers and adopters never exchange numbers. Every question, update and handover detail is routed through the PLF case manager.",
    icon: <ShieldIcon className="h-5 w-5" />,
  },
  {
    title: "Escrow-protected fees",
    body: "The adoption fee is paid into PLF escrow with PayFast. Funds are only released after the vet clearance is verified and the handover happened.",
    icon: <PawMark className="h-5 w-5" />,
  },
  {
    title: "Vet clearance first",
    body: "A PLF vet voucher covers the pre-handover health check, sterilisation confirmation and vaccinations, so the dog is documented before it travels.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
        <path d="M12 21s-7-4.4-7-10V6l7-3 7 3v5c0 5.6-7 10-7 10Z" strokeLinejoin="round" />
        <path d="M12 9v4m0 0-2 2m2-2 2 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default async function HomePage() {
  const [featured, stats] = await Promise.all([searchListings({ sort: "newest" }), getAdminStats()]);
  const dogs = featured.slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-cream-200 bg-cream-100">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, rgba(47,122,85,0.18) 0, transparent 42%), radial-gradient(circle at 88% 12%, rgba(217,130,43,0.2) 0, transparent 38%)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="chip border-forest-200 bg-white text-forest-800">
              <PawMark className="h-3.5 w-3.5 text-clay-600" />
              South Africa&apos;s middleman for dog rehoming
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-forest-900 sm:text-5xl lg:text-6xl">
              Rehome a dog
              <span className="block text-forest-600">without the risk.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-forest-900/70">
              petLoversFinders (PLF) keeps both sides safe: every listing is reviewed, the adoption fee is held in
              escrow, and a vet voucher funds the pre-handover clearance. Rehomers and adopters never deal directly.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dogs" className="btn-primary px-6 py-3 text-sm">
                Browse available dogs
              </Link>
              <Link href="/rehomer/new" className="btn-outline px-6 py-3 text-sm">
                List a dog for rehoming
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-forest-900/10 pt-6">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/55">Dogs live</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-forest-900">{stats.liveListings}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/55">Adoptions done</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-forest-900">{stats.completedAdoptions}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-forest-900/55">Held in escrow</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-forest-900">
                  {rand(stats.heldEscrowCents)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-cream-200 shadow-[0_24px_60px_rgba(17,54,36,0.18)]">
              <DogImage
                src={HERO_IMAGE}
                alt="A happy adopter with her rescue dog"
                ratio="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]"
                className="h-full w-full"
              />
            </div>

            <div className="absolute -bottom-6 -left-4 w-64 rounded-2xl border border-cream-200 bg-white p-4 shadow-lg sm:-left-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay-600">Escrow status</p>
              <p className="mt-1 font-display text-xl font-semibold text-forest-900">Funds held by PLF</p>
              <p className="mt-1 text-xs leading-relaxed text-forest-900/65">
                Released to the rehomer only after the vet pack is verified and handover is confirmed.
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
                <div className="h-full w-3/4 rounded-full bg-forest-500" />
              </div>
            </div>

            <div className="absolute -right-3 top-6 rounded-2xl border border-cream-200 bg-white px-4 py-3 shadow-lg sm:-right-6">
              <p className="flex items-center gap-2 text-xs font-semibold text-forest-800">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                  <ShieldIcon className="h-3.5 w-3.5" />
                </span>
                Contact details hidden
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured dogs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Available now"
            title="Dogs waiting for a home"
            description="Every listing below has been reviewed by a PLF admin. Adoption fees are held in escrow until the handover is complete."
          />
          <Link href="/dogs" className="btn-outline">See all dogs</Link>
        </div>

        {dogs.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dogs.map((dog) => (
              <DogCard key={dog.id} dog={dog} />
            ))}
          </div>
        ) : (
          <p className="card mt-8 px-6 py-12 text-center text-sm text-forest-900/60">
            No dogs are live yet. Check back soon or list a dog for rehoming.
          </p>
        )}
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-forest-800 bg-forest-900 py-16 text-cream-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-clay-300">How PLF works</p>
            <h2 className="font-display text-3xl font-semibold">The middleman model, step by step</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-100/70">
              The adoption price is set by the rehomer and reviewed by PLF. All communication is routed through admins,
              public pages hide seller contact details, and escrow logic stays server-authoritative.
            </p>
          </div>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FLOW.map((item) => (
              <li key={item.step} className="rounded-2xl border border-forest-700/60 bg-forest-800/60 p-5">
                <span className="font-display text-2xl font-semibold text-clay-300">{item.step}</span>
                <h3 className="mt-2 font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-100/70">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Promises */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Why adopt through PLF"
          title="Built so nobody gets burned"
          description="Rehoming scams usually start with a direct payment and no paperwork. PLF removes both."
        />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PROMISES.map((promise) => (
            <div key={promise.title} className="card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
                {promise.icon}
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-forest-900">{promise.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-forest-900/70">{promise.body}</p>
            </div>
          ))}
        </div>

        {/* Vet Care & Rescue Fund Banner */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-forest-300 bg-forest-900 p-8 text-cream-50 sm:flex-row sm:items-center">
          <div>
            <span className="chip border-forest-600 bg-forest-800 text-[10px] uppercase font-bold text-clay-300">
              PLF Vet Care &amp; Rescue Fund
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold">Can&apos;t adopt right now? You can still save a dog.</h3>
            <p className="mt-2 max-w-xl text-sm text-cream-100/70 leading-relaxed">
              Every Rand funds pre-handover vet checks, sterilisation surgeries, and vaccinations across South African
              communities. 100% transparent veterinary allocation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/donate" className="btn-clay px-6 py-3 font-semibold shadow-md">
              Donate to Vet Fund
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl border border-clay-300 bg-clay-100 p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-2xl font-semibold text-forest-900">Ready to start an adoption case?</h3>
            <p className="mt-2 max-w-xl text-sm text-forest-900/70">
              Sign in as an adopter to apply, as a rehomer to list a dog, or open the PLF admin console to run the
              review and escrow workflow end to end.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="btn-primary">Sign in</Link>
            <Link href="/admin" className="btn-outline">Admin console</Link>
          </div>
        </div>
      </section>
    </>
  );
}
