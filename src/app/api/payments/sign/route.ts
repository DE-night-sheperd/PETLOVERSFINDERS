import { NextResponse } from "next/server";
import { signPaymentPayload } from "@/lib/payments";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Diagnostic helper for admin sandbox testing.
 * Computes the HMAC signature with the server secret.
 */
export async function GET(request: Request) {
  try {
    await requireRole("admin");
  } catch {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const url = new URL(request.url);
  const applicationId = Number.parseInt(url.searchParams.get("appId") ?? "", 10);
  const amountCents = Number.parseInt(url.searchParams.get("amountCents") ?? "", 10);
  const reference = url.searchParams.get("ref") ?? "";

  if (!Number.isFinite(applicationId) || !Number.isFinite(amountCents) || !reference) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  const signature = signPaymentPayload({ applicationId, amountCents, reference });
  return NextResponse.json({ applicationId, amountCents, reference, signature });
}
