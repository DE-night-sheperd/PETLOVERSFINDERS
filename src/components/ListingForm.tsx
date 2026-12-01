"use client";

import { ActionForm } from "@/components/ActionForm";
import { createListingAction } from "@/lib/actions";
import { ENERGIES, PROVINCES, SEXES, SIZES } from "@/lib/constants";

const PHOTO_SUGGESTIONS = [
  "https://images.pexels.com/photos/30586500/pexels-photo-30586500.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/17628647/pexels-photo-17628647.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/12584231/pexels-photo-12584231.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/1322182/pexels-photo-1322182.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
];

export function ListingForm() {
  return (
    <ActionForm
      action={createListingAction}
      submitLabel="Submit for PLF review"
      onSuccessRedirect="/rehomer"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Dog&apos;s name</label>
          <input id="name" name="name" className="input" placeholder="e.g. Nala" required />
        </div>
        <div>
          <label className="label" htmlFor="breed">Breed or mix</label>
          <input id="breed" name="breed" className="input" placeholder="e.g. Africanis mix" required />
        </div>

        <div>
          <label className="label" htmlFor="sex">Sex</label>
          <select id="sex" name="sex" className="input" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {SEXES.map((sex) => (
              <option key={sex.value} value={sex.value}>{sex.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ageMonths">Age (months)</label>
          <input id="ageMonths" name="ageMonths" type="number" min={1} max={240} className="input" required />
        </div>

        <div>
          <label className="label" htmlFor="size">Size</label>
          <select id="size" name="size" className="input" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {SIZES.map((size) => (
              <option key={size.value} value={size.value}>{size.label} ({size.hint})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="energy">Energy level</label>
          <select id="energy" name="energy" className="input" defaultValue="medium">
            {ENERGIES.map((energy) => (
              <option key={energy.value} value={energy.value}>{energy.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="city">Town / city</label>
          <input id="city" name="city" className="input" placeholder="e.g. Johannesburg" required />
        </div>
        <div>
          <label className="label" htmlFor="province">Province</label>
          <select id="province" name="province" className="input" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="price">Adoption price (R)</label>
          <input id="price" name="price" type="number" min={250} max={25000} step={50} className="input" required />
          <p className="mt-1.5 text-[11px] text-forest-900/55">
            You set the price (R250 – R25 000). PLF adds a 10% service fee on top and reviews it before going live.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="microchip">Microchip number (optional)</label>
          <input id="microchip" name="microchip" className="input" placeholder="15-digit chip number" />
        </div>
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="description">About this dog</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          minLength={40}
          required
          className="input"
          placeholder="Temperament, training, health, what kind of home would suit them…"
        />
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="imageUrl">Photo URL (optional)</label>
        <input id="imageUrl" name="imageUrl" list="photo-suggestions" className="input" placeholder="https://…" />
        <datalist id="photo-suggestions">
          {PHOTO_SUGGESTIONS.map((url) => (
            <option key={url} value={url} />
          ))}
        </datalist>
      </div>

      <fieldset className="mt-4 grid gap-2 sm:grid-cols-2">
        <legend className="label">Health & temperament</legend>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="vaccinated" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Vaccinated
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="sterilised" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Sterilised
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="goodWithKids" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Good with children
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="goodWithDogs" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Good with other dogs
        </label>
      </fieldset>

      <p className="mt-4 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs leading-relaxed text-forest-900/65">
        Your contact details stay hidden. Adopters apply through PLF, an admin reviews every application, and the
        adoption fee is held in escrow until the handover is complete.
      </p>
    </ActionForm>
  );
}
