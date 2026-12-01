import { NextResponse } from "next/server";
import { getDonationStats, getRecentDonations } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Public donation stats and recent gifts API.
 * GET /api/donations
 */
export async function GET() {
  const [stats, recent] = await Promise.all([
    getDonationStats(),
    getRecentDonations(15),
  ]);

  return NextResponse.json({
    currency: "ZAR",
    totalDonationsCount: stats.totalCount,
    totalDonatedCents: stats.totalCents,
    totalDonatedRand: (stats.totalCents / 100).toFixed(2),
    funds: stats.funds,
    recentDonations: recent.map((d) => ({
      id: d.id,
      amountCents: d.amountCents,
      amountRand: (d.amountCents / 100).toFixed(2),
      fund: d.fundAllocation,
      donor: d.isAnonymous ? "Anonymous Supporter" : d.donorName,
      message: d.message,
      sponsoredDog: d.listing ? { id: d.listing.id, name: d.listing.name } : null,
      createdAt: d.createdAt,
    })),
  });
}
