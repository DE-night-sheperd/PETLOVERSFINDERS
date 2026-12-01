import Link from "next/link";
import { CatalogFilters } from "@/components/CatalogFilters";
import { DogCard } from "@/components/DogCard";
import { EmptyState, SectionHeading } from "@/components/ui";
import { searchListings, type CatalogFilters as CatalogFiltersType } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Find a dog" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DogsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const filters: CatalogFiltersType = {
    q: first(params.q) || undefined,
    province: first(params.province) || undefined,
    size: first(params.size) || undefined,
    sex: first(params.sex) || undefined,
    age: first(params.age) || undefined,
    maxPrice: Number.parseInt(first(params.maxPrice) ?? "", 10) || undefined,
    vaccinated: first(params.vaccinated) === "true",
    sterilised: first(params.sterilised) === "true",
    sort: (first(params.sort) as CatalogFiltersType["sort"]) || "newest",
  };

  const dogs = await searchListings(filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Public catalogue"
        title="Dogs available for adoption"
        description="Only listings approved by a PLF admin appear here. Rehomer contact details are never published – apply through PLF and an admin will handle everything."
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <CatalogFilters filters={filters} />
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-forest-900/65">
              <span className="font-semibold text-forest-900">{dogs.length}</span> dog{dogs.length === 1 ? "" : "s"} available
            </p>
            <p className="text-xs text-forest-900/50">Fees shown in ZAR · held in PLF escrow until handover</p>
          </div>

          {dogs.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {dogs.map((dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No dogs match those filters"
              description="Try widening the price range or clearing the province filter. New listings are published after PLF review."
              action={
                <Link href="/dogs" className="btn-outline mt-2">
                  Reset filters
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
