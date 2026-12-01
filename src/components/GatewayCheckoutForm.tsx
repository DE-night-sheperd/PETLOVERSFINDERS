"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { payEscrowAction } from "@/lib/actions";
import { randExact } from "@/lib/format";
import { ShieldIcon, PawMark } from "@/components/ui";

export function GatewayCheckoutForm({
  applicationId,
  amountCents,
  dogName,
  adopterName,
  adopterEmail,
  payfastParams,
}: {
  applicationId: number;
  amountCents: number;
  dogName: string;
  adopterName: string;
  adopterEmail?: string;
  payfastParams: {
    gatewayUrl: string;
    fields: Record<string, string>;
    reference: string;
  };
}) {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<"instant_eft" | "card" | "snapscan">("instant_eft");
  const [isSimulating, setIsSimulating] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleInstantEscrowSim = async () => {
    setIsSimulating(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.set("applicationId", String(applicationId));
      fd.set("paymentMethod", selectedMethod === "instant_eft" ? "PayFast Instant EFT" : selectedMethod === "card" ? "PayFast Card" : "SnapScan");
      const res = await payEscrowAction(fd);
      if (res.ok) {
        setFeedback({ ok: true, message: res.message ?? "Escrow payment captured successfully!" });
        setTimeout(() => {
          router.push(`/adopter/applications/${applicationId}`);
        }, 1200);
      } else {
        setFeedback({ ok: false, message: res.error });
      }
    } catch (e) {
      setFeedback({ ok: false, message: (e as Error).message });
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Payment method selector */}
      <div>
        <label className="label">Select Payment Method (South Africa)</label>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              id: "instant_eft" as const,
              title: "Instant EFT",
              banks: "Capitec, FNB, Absa, Nedbank, Standard, Investec, TymeBank",
              badge: "Fastest",
            },
            {
              id: "card" as const,
              title: "Debit / Credit Card",
              banks: "Visa, Mastercard with 3D Secure OTP verification",
              badge: "Protected",
            },
            {
              id: "snapscan" as const,
              title: "SnapScan / Zapper",
              banks: "Instant mobile QR code checkout",
              badge: "Mobile",
            },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMethod(m.id)}
              className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                selectedMethod === m.id
                  ? "border-forest-700 bg-forest-50/80 ring-2 ring-forest-700/20 shadow-sm"
                  : "border-cream-300 bg-white hover:border-forest-400"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-forest-900 text-sm">{m.title}</span>
                <span className="rounded-full bg-cream-200/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-forest-800">
                  {m.badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-forest-900/60">{m.banks}</p>
            </button>
          ))}
        </div>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl p-4 text-sm font-medium ${
            feedback.ok
              ? "border border-forest-300 bg-forest-50 text-forest-800"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {/* Gateway Hand-off Buttons */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={handleInstantEscrowSim}
          disabled={isSimulating}
          className="btn-clay w-full py-4 text-base font-bold shadow-md hover:bg-clay-600 disabled:opacity-50"
        >
          {isSimulating ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Authorizing Escrow Deposit…
            </>
          ) : (
            <>
              <ShieldIcon className="h-5 w-5" />
              Deposit {randExact(amountCents)} into PLF Escrow
            </>
          )}
        </button>

        <form
          action={payfastParams.gatewayUrl}
          method="POST"
          target="_blank"
          className="w-full text-center"
        >
          {Object.entries(payfastParams.fields).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <button
            type="submit"
            className="btn-outline w-full py-2.5 text-xs text-forest-900/75 hover:bg-forest-50"
          >
            Launch Official PayFast Sandbox Modal (External Gateway Window)
          </button>
        </form>
      </div>

      {/* Wire gateway details */}
      <div className="rounded-2xl border border-cream-200 bg-cream-50 p-4 text-xs space-y-2 text-forest-900/65">
        <p className="font-semibold text-forest-900 flex items-center gap-1.5">
          <PawMark className="h-3.5 w-3.5 text-clay-600" />
          Gateway Architecture &amp; Escrow Guarantee
        </p>
        <p>
          • <strong>Escrow Reference:</strong> <code className="font-mono bg-white px-1 py-0.5 rounded border border-cream-300">{payfastParams.reference}</code>
        </p>
        <p>
          • <strong>Funds are held under PLF Trust:</strong> The rehomer will <em>never</em> receive your payment until an admin reviews the veterinary clearance certificate and both parties complete the physical dog handover.
        </p>
        <p>
          • <strong>Automatic ITN:</strong> Our webhook listener at <code className="font-mono bg-white px-1 py-0.5 rounded border border-cream-300">/api/payments/notify</code> listens for bank confirmation before triggering the vet voucher workflow.
        </p>
      </div>
    </div>
  );
}
