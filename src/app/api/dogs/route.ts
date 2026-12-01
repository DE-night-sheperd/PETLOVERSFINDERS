import { NextResponse } from "next/server";
import { searchListings, type CatalogFilters } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Public catalogue API.
 * GET /api/dogs?province=Gauteng&size=medium&maxPrice=150000&q=staffie
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const filters: CatalogFilters = {
    q: url.searchParams.get("q") ?? undefined,
    province: url.searchParams.get("province") ?? undefined,
    size: url.searchParams.get("size") ?? undefined,
    sex: url.searchParams.get("sex") ?? undefined,
    age: url.searchParams.get("age") ?? undefined,
    maxPrice: Number.parseInt(url.searchParams.get("maxPrice") ?? "", 10) || undefined,
    vaccinated: url.searchParams.get("vaccinated") === "true",
    sterilised: url.searchParams.get("sterilised") === "true",
    sort: (url.searchParams.get("sort") as CatalogFilters["sort"]) ?? "newest",
  };

  const dogs = await searchListings(filters);

  return NextResponse.json({
    count: dogs.length,
    currency: "ZAR",
    note: "Rehomer contact details are intentionally omitted. All enquiries go through PLF.",
    dogs: dogs.map((dog) => ({
      id: dog.id,
      name: dog.name,
      breed: dog.breed,
      sex: dog.sex,
      ageMonths: dog.ageMonths,
      size: dog.size,
      energy: dog.energy,
      city: dog.city,
      province: dog.province,
      priceCents: dog.priceCents,
      vaccinated: dog.vaccinated,
      sterilised: dog.sterilised,
      goodWithKids: dog.goodWithKids,
      goodWithDogs: dog.goodWithDogs,
      imageUrl: dog.imageUrl,
      rehomer: { verified: dog.rehomer.verified, city: dog.rehomer.city, province: dog.rehomer.province },
      url: `/dogs/${dog.id}`,
    })),
  });
}
