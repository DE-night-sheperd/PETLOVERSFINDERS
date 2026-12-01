import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, ShieldIcon, PawMark } from "@/components/ui";
import { GatewayCheckoutForm } from "@/components/GatewayCheckoutForm";
import { ESCROW_STATUS, PLATFORM_FEE_RATE } from "@/lib/constants";
import { randExact } from "@/lib/format";
import { getCaseFile } from "@/lib/queries";
import { requireProfile } from "@/lib/session";
import { buildPayFastGatewayParams } from "@/lib/payments";

export const dynamic = "force-dynamic";

type Params = Promise<{ applicationId: string }>;

export const metadata = { title: "Secure Escrow Checkout" };

export default async function CheckoutPage({ params }: { params: Params }) {
  const me = await requireProfile();
  const { applicationId } = await params;
  const appIdNum = Number.parseInt(applicationId, 10);
  const caseFile = await getCaseFile(appIdNum);
  if (!caseFile) notFound();
  if (me.role !== "admin" && caseFile.application.adopterId !== me.id) redirect("/adopter");

  const { application, listing, escrow, adopter } = caseFile;
  const payable = escrow?.status === "awaiting_payment" && application.status === "approved";

  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const payfastParams = buildPayFastGatewayParams({
    applicationId: application.id,
    amountCents: escrow?.amountCents ?? listing.priceCents,
    itemName: `${listing.name} (${listing.breed})`,
    itemDescription: `PLF Escrow Deposit for adoption application #${application.id}`,
    returnUrl: `${origin}/adopter/applications/${application.id}?payment=success`,
    cancelUrl: `${origin}/checkout/${application.id}?payment=cancelled`,
    notifyUrl: `${origin}/api/payments/notify`,
    donorName: adopter.fullName,
    donorEmail: adopter.email,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-forest-900/55">
        <Link href="/adopter" className="hover:text-forest-800">My applications</Link>
        <span>/</span>
        <Link href={`/adopter/applications/${application.id}`} className="hover:text-forest-800">
          Case #{application.id}
        </Link>
        <span>/</span>
        <span className="font-medium text-forest-800">Checkout</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="chip border-clay-300 bg-clay-100 text-clay-700">
            <PawMark className="h-3.5 w-3.5 text-clay-600" />
            PayFast &amp; Ozow Verified Architecture
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
            Secure Escrow Checkout
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-forest-900/70">
            Your adoption fee is securely locked in PLF trust escrow. Funds are never released to the seller or rehomer
            until an admin inspects the full veterinary clearance certificate and confirms the physical handover.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_360px]">
        <div className="space-y-6">
          <Card>
            <div className="flex items-start gap-4">
              <DogImage src={listing.imageUrl} alt={listing.name} ratio="aspect-square" className="h-20 w-20 rounded-2xl" />
              <div>
                <h2 className="font-display text-xl font-semibold text-forest-900">{listing.name}</h2>
                <p className="text-sm text-forest-900/65">
                  {listing.breed} · {listing.city}, {listing.province}
                </p>
                <p className="mt-1 text-xs text-forest-900/55">
                  Application #{application.id} · Adopter: <strong>{adopter.fullName}</strong>
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-cream-200 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-forest-900/70">Adoption fee (held in PLF Escrow)</dt>
                <dd className="font-semibold text-forest-900">{randExact(escrow?.amountCents ?? listing.priceCents)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-forest-900/70">PLF Service &amp; Escrow Protection fee ({Math.round(PLATFORM_FEE_RATE * 100)}%)</dt>
                <dd className="font-semibold text-red-700">− {randExact(escrow?.feeCents ?? Math.round(listing.priceCents * 0.1))}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-cream-200 pt-3">
                <dt className="text-forest-900/70">Net payout to rehomer after handover</dt>
                <dd className="font-semibold text-forest-700">{randExact(escrow?.payoutCents ?? Math.round(listing.priceCents * 0.9))}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-forest-50 p-4 border border-forest-200">
                <div>
                  <dt className="font-bold text-forest-900 text-base">Total Escrow Deposit Due</dt>
                  <p className="text-[11px] text-forest-900/60">Protected by PLF middleman guarantee</p>
                </div>
                <dd className="font-display text-2xl font-bold text-forest-900">
                  {randExact(escrow?.amountCents ?? listing.priceCents)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-cream-200 pt-6">
              {payable ? (
                <GatewayCheckoutForm
                  applicationId={application.id}
                  amountCents={escrow?.amountCents ?? listing.priceCents}
                  dogName={listing.name}
                  adopterName={adopter.fullName}
                  adopterEmail={adopter.email}
                  payfastParams={payfastParams}
                />
              ) : (
                <div className="rounded-2xl border border-cream-200 bg-cream-50 p-6 text-center space-y-3">
                  <StatusBadge
                    label={escrow?.status ? ESCROW_STATUS[escrow.status]?.label ?? escrow.status : "Processed"}
                    tone={escrow?.status ? ESCROW_STATUS[escrow.status]?.tone ?? "slate" : "green"}
                  />
                  <p className="text-sm font-semibold text-forest-900">
                    {escrow?.status === "held"
                      ? "Your deposit is safely held in PLF Escrow. The rehomer has been notified to complete the vet clearance check."
                      : escrow?.status === "released"
                        ? "This adoption is completed and the payout was successfully released to the rehomer."
                        : escrow?.status === "refunded"
                          ? "This escrow payment was refunded to you."
                          : "Payment is not open for this case at this time."}
                  </p>
                  <Link href={`/adopter/applications/${application.id}`} className="btn-primary inline-flex">
                    Return to Case File
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card className="border-forest-200 bg-forest-50 p-5">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-forest-900">
              <ShieldIcon className="h-5 w-5 text-forest-700" />
              The PLF Escrow Shield
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs text-forest-900/75 leading-relaxed">
              <li className="flex gap-2">
                <span className="font-bold text-forest-800">1.</span>
                <span><strong>No direct transfer:</strong> The rehomer never sees your card or banking details.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-forest-800">2.</span>
                <span><strong>Mandatory Vet Clearance:</strong> A PLF voucher is generated so the dog receives health checks and vaccines first.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-forest-800">3.</span>
                <span><strong>100% Refund Guarantee:</strong> If the dog fails clearance or the adoption cancels, funds are fully refunded.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-forest-800">4.</span>
                <span><strong>Admin Controlled:</strong> Both parties must confirm handover before the release button unlocks.</span>
              </li>
            </ul>
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-base font-semibold text-forest-900">
              Gateway Tech Specs
            </h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between border-b border-cream-100 pb-1.5">
                <span className="text-forest-900/60">Gateway</span>
                <span className="font-medium text-forest-900">PayFast / Ozow</span>
              </div>
              <div className="flex justify-between border-b border-cream-100 pb-1.5">
                <span className="text-forest-900/60">Signature</span>
                <span className="font-mono text-[10px] text-forest-900">HMAC-SHA256</span>
              </div>
              <div className="flex justify-between border-b border-cream-100 pb-1.5">
                <span className="text-forest-900/60">Webhook</span>
                <span className="font-mono text-[10px] text-forest-900">/api/payments/notify</span>
              </div>
              <div className="flex justify-between">
                <span className="text-forest-900/60">Security</span>
                <span className="font-medium text-forest-700">3D-Secure 2.0</span>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}
