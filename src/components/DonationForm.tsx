"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { DONATION_FUNDS, DONATION_TIERS } from "@/lib/constants";
import { createDonationAction } from "@/lib/actions";
import { rand } from "@/lib/format";
import type { Profile } from "@/db/schema";
import { ShieldIcon, PawMark } from "@/components/ui";

export function DonationForm({
  user,
  initialDog,
  initialFund = "vet_care",
}: {
  user: Profile | null;
  initialDog?: { id: number; name: string; breed: string } | null;
  initialFund?: string;
}) {
  const [selectedTier, setSelectedTier] = useState<number | null>(500);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [fund, setFund] = useState<string>(initialFund);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("PayFast Instant EFT (sandbox)");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const activeAmountRand = selectedTier !== null ? selectedTier : Number.parseFloat(customAmount) || 0;

  const currentTierInfo = DONATION_TIERS.find((t) => t.amountRand === selectedTier);

  return (
    <div className="card overflow-hidden border-forest-200/80 p-6 sm:p-8">
      {result?.ok ? (
        <div className="rounded-2xl border border-forest-200 bg-forest-50 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-600 text-cream-50">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-7 w-7">
              <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h3 className="mt-4 font-display text-2xl font-semibold text-forest-900">
            Thank You for Your Generosity!
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-forest-900/75">
            {result.text}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setResult(null)}
              className="btn-outline px-5 py-2 text-xs"
            >
              Make another donation
            </button>
            <Link href="/dogs" className="btn-primary px-5 py-2 text-xs">
              View adoptable dogs
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            data.set("amount", String(activeAmountRand));
            startTransition(async () => {
              const res = await createDonationAction(data);
              setResult(res.ok ? { ok: true, text: res.message ?? "Thank you for your donation!" } : { ok: false, text: res.error });
            });
          }}
          className="space-y-6"
        >
          {initialDog ? (
            <div className="flex items-center gap-3 rounded-xl border border-clay-300 bg-clay-100 p-3.5 text-sm text-forest-900">
              <PawMark className="h-5 w-5 shrink-0 text-clay-600" />
              <div>
                <p className="font-semibold text-forest-900">Sponsoring {initialDog.name}&apos;s care</p>
                <p className="text-xs text-forest-900/65">
                  Your gift helps cover pre-handover vet checks, vaccinations and clearance documents for {initialDog.name}.
                </p>
              </div>
              <input type="hidden" name="listingId" value={initialDog.id} />
            </div>
          ) : null}

          {/* Tier buttons */}
          <div>
            <label className="label">Choose a gift amount (ZAR)</label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {DONATION_TIERS.map((tier) => {
                const isSelected = selectedTier === tier.amountRand;
                return (
                  <button
                    key={tier.amountRand}
                    type="button"
                    onClick={() => {
                      setSelectedTier(tier.amountRand);
                      setCustomAmount("");
                    }}
                    className={`relative flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition ${
                      isSelected
                        ? "border-forest-700 bg-forest-700 text-cream-50 shadow-sm"
                        : "border-cream-300 bg-white text-forest-900 hover:border-forest-600 hover:bg-forest-50/50"
                    }`}
                  >
                    {"popular" in tier && tier.popular ? (
                      <span
                        className={`absolute -top-2.5 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                          isSelected ? "bg-clay-400 text-forest-900" : "bg-clay-500 text-white"
                        }`}
                      >
                        Popular
                      </span>
                    ) : null}
                    <span className="font-display text-lg font-bold">R {tier.amountRand}</span>
                    <span
                      className={`mt-0.5 text-[10px] leading-tight ${
                        isSelected ? "text-cream-100/80" : "text-forest-900/60"
                      }`}
                    >
                      {tier.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom Amount */}
            <div className="mt-3 flex items-center gap-3">
              <span className="text-xs font-semibold text-forest-900/60">Or enter a custom amount:</span>
              <div className="relative max-w-xs flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-forest-900/60">
                  R
                </span>
                <input
                  type="number"
                  min={20}
                  max={100000}
                  step={10}
                  placeholder="e.g. 750"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedTier(null);
                  }}
                  className="input pl-7 text-sm font-semibold"
                />
              </div>
            </div>

            {/* Impact statement */}
            {currentTierInfo ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-forest-50 px-3.5 py-2 text-xs font-medium text-forest-800">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-200 text-forest-800 text-[10px] font-bold">
                  ✓
                </span>
                <span>
                  <strong>Your impact:</strong> {currentTierInfo.impact}
                </span>
              </p>
            ) : activeAmountRand >= 20 ? (
              <p className="mt-3 text-xs text-forest-900/60">
                A donation of <strong>{rand(activeAmountRand * 100)}</strong> directly funds vital veterinary clearance and rehoming support across South Africa.
              </p>
            ) : null}
          </div>

          {/* Fund allocation */}
          <div>
            <label className="label" htmlFor="fundAllocation">
              Allocate your donation to
            </label>
            <select
              id="fundAllocation"
              name="fundAllocation"
              value={fund}
              onChange={(e) => setFund(e.target.value)}
              className="input font-medium"
            >
              {DONATION_FUNDS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-forest-900/55">
              {DONATION_FUNDS.find((f) => f.value === fund)?.description}
            </p>
          </div>

          {/* Donor info */}
          <div className="border-t border-cream-200 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-forest-900/60">
                Your Details
              </span>
              <label className="flex items-center gap-2 text-xs font-medium text-forest-900/75 cursor-pointer">
                <input
                  type="checkbox"
                  name="isAnonymous"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-cream-300 text-forest-700 focus:ring-forest-600"
                />
                Donate anonymously
              </label>
            </div>

            {!isAnonymous ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="donorName">
                    Your Name
                  </label>
                  <input
                    id="donorName"
                    name="donorName"
                    defaultValue={user?.fullName ?? ""}
                    placeholder="e.g. Sipho Dlamini"
                    className="input"
                    required={!isAnonymous}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="donorEmail">
                    Email address (for receipt)
                  </label>
                  <input
                    id="donorEmail"
                    name="donorEmail"
                    type="email"
                    defaultValue={user?.email ?? ""}
                    placeholder="e.g. sipho@example.co.za"
                    className="input"
                  />
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-xs text-forest-900/60">
                Your name will appear as &ldquo;Anonymous Supporter&rdquo; on the public supporters wall.
              </p>
            )}

            <div className="mt-3">
              <label className="label" htmlFor="message">
                Dedication or message of support (optional)
              </label>
              <textarea
                id="message"
                name="message"
                rows={2}
                placeholder="e.g. In loving memory of Bruno, our gentle Boerboel..."
                className="input"
              />
            </div>
          </div>

          {/* Payment method selection */}
          <div className="border-t border-cream-200 pt-5">
            <label className="label">Payment method (South Africa)</label>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { id: "PayFast Instant EFT (sandbox)", label: "PayFast Instant EFT", sub: "Capitec, FNB, Absa, Nedbank, Standard" },
                { id: "PayFast Credit Card (sandbox)", label: "Credit / Debit Card", sub: "Visa & Mastercard (3D Secure)" },
                { id: "SnapScan / Zapper (sandbox)", label: "SnapScan / Zapper", sub: "Instant QR scan & pay" },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer flex-col rounded-xl border p-3 text-left transition ${
                    paymentMethod === m.id
                      ? "border-forest-700 bg-forest-50 ring-1 ring-forest-700"
                      : "border-cream-300 bg-white hover:border-forest-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="h-3.5 w-3.5 text-forest-700"
                    />
                    <span className="text-xs font-semibold text-forest-900">{m.label}</span>
                  </div>
                  <span className="mt-1 text-[10px] text-forest-900/55">{m.sub}</span>
                </label>
              ))}
            </div>
          </div>

          {result?.ok === false ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {result.text}
            </div>
          ) : null}

          {/* Submit button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={pending || activeAmountRand < 20}
              className="btn-clay w-full py-3.5 text-base font-bold shadow-md hover:bg-clay-600"
            >
              {pending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Processing donation…
                </>
              ) : (
                <>
                  <PawMark className="h-4 w-4" />
                  Donate {rand(activeAmountRand * 100)} Now
                </>
              )}
            </button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-forest-900/50">
              <ShieldIcon className="h-3.5 w-3.5 text-forest-600" />
              Secure PayFast sandbox transaction · 100% transparent veterinary allocation
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
