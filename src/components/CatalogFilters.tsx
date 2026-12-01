import Link from "next/link";
import { AGE_BANDS, PROVINCES, SEXES, SIZES } from "@/lib/constants";
import type { CatalogFilters } from "@/lib/queries";

const PRICE_OPTIONS = [
  { value: "", label: "Any price" },
  { value: "75000", label: "Up to R750" },
  { value: "120000", label: "Up to R1 200" },
  { value: "180000", label: "Up to R1 800" },
  { value: "250000", label: "Up to R2 500" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "age_asc", label: "Age: youngest first" },
];

export function CatalogFilters({ filters }: { filters: CatalogFilters }) {
  return (
    <form method="get" action="/dogs" className="card space-y-4 p-5">
      <div>
        <label className="label" htmlFor="q">Search</label>
        <input
          id="q"
          name="q"
          defaultValue={filters.q ?? ""}
          placeholder="Breed, name or city…"
          className="input"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="province">Province</label>
          <select id="province" name="province" defaultValue={filters.province ?? ""} className="input">
            <option value="">Anywhere in South Africa</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="size">Size</label>
          <select id="size" name="size" defaultValue={filters.size ?? ""} className="input">
            <option value="">Any size</option>
            {SIZES.map((size) => (
              <option key={size.value} value={size.value}>{size.label} ({size.hint})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="sex">Sex</label>
          <select id="sex" name="sex" defaultValue={filters.sex ?? ""} className="input">
            <option value="">Any</option>
            {SEXES.map((sex) => (
              <option key={sex.value} value={sex.value}>{sex.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="age">Age</label>
          <select id="age" name="age" defaultValue={filters.age ?? ""} className="input">
            <option value="">Any age</option>
            {AGE_BANDS.map((band) => (
              <option key={band.value} value={band.value}>{band.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="maxPrice">Max adoption fee</label>
          <select id="maxPrice" name="maxPrice" defaultValue={filters.maxPrice ? String(filters.maxPrice) : ""} className="input">
            {PRICE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" defaultValue={filters.sort ?? "newest"} className="input">
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-forest-800">
          <input
            type="checkbox"
            name="vaccinated"
            value="true"
            defaultChecked={filters.vaccinated}
            className="h-4 w-4 rounded border-cream-300 text-forest-700 focus:ring-forest-600"
          />
          Vaccinated
        </label>
        <label className="flex items-center gap-2 text-sm text-forest-800">
          <input
            type="checkbox"
            name="sterilised"
            value="true"
            defaultChecked={filters.sterilised}
            className="h-4 w-4 rounded border-cream-300 text-forest-700 focus:ring-forest-600"
          />
          Sterilised
        </label>
      </div>

      <div className="flex gap-2 border-t border-cream-200 pt-4">
        <button type="submit" className="btn-primary flex-1">Apply filters</button>
        <Link href="/dogs" className="btn-outline">Reset</Link>
      </div>
    </form>
  );
}
