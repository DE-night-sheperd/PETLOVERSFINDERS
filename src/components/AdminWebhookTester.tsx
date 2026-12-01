"use client";

import { useState } from "react";
import { rand } from "@/lib/format";

export function AdminWebhookTester({
  applicationId,
  amountCents,
  defaultReference,
}: {
  applicationId: number;
  amountCents: number;
  defaultReference?: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ status: number; text: string } | null>(null);

  const simulateITN = async (isValidSignature = true) => {
    setLoading(true);
    setResponse(null);
    try {
      const ref = defaultReference || `PF-ITN-${Date.now().toString(36).toUpperCase()}`;

      let signature = "";
      if (isValidSignature) {
        // Compute through helper endpoint
        const res = await fetch(`/api/payments/sign?appId=${applicationId}&amountCents=${amountCents}&ref=${encodeURIComponent(ref)}`);
        const data = await res.json();
        signature = data.signature;
      } else {
        signature = "tampered_invalid_signature_hex_1234567890abcdef";
      }

      const postRes = await fetch("/api/payments/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId,
          amountCents,
          reference: ref,
          signature,
        }),
      });

      const text = await postRes.text();
      setResponse({ status: postRes.status, text });

      if (postRes.ok) {
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (e) {
      setResponse({ status: 500, text: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-cream-300 bg-cream-50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-900/60">
            Payment Gateway Diagnostics
          </span>
          <p className="text-xs font-semibold text-forest-900">
            Test PayFast Instant Transaction Notification (ITN)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="btn-outline px-3 py-1 text-xs"
        >
          {open ? "Hide Tester" : "Open Webhook Tester"}
        </button>
      </div>

      {open ? (
        <div className="mt-4 pt-3 border-t border-cream-200 space-y-3 text-xs">
          <p className="text-forest-900/70">
            Simulate a PayFast server-to-server webhook delivery against{" "}
            <code className="bg-white px-1 py-0.5 rounded border border-cream-300">
              /api/payments/notify
            </code>{" "}
            for {rand(amountCents)}.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => simulateITN(true)}
              className="btn-primary px-3.5 py-1.5 text-xs font-medium"
            >
              {loading ? "Triggering Webhook…" : "Trigger Valid ITN (Locks Escrow)"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => simulateITN(false)}
              className="btn-danger px-3.5 py-1.5 text-xs font-medium"
            >
              Trigger Invalid Signature (Assert 401 Rejection)
            </button>
          </div>

          {response ? (
            <div
              className={`rounded-lg p-3 font-mono text-[11px] ${
                response.status === 200
                  ? "bg-forest-100 text-forest-800 border border-forest-300"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              <div className="font-bold mb-1">
                HTTP {response.status} {response.status === 200 ? "OK (Valid)" : "Rejected"}
              </div>
              <div>Response: {response.text}</div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
