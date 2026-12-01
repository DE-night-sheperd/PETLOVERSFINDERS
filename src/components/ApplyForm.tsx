"use client";

import { ActionForm } from "@/components/ActionForm";
import { HOME_TYPES } from "@/lib/constants";
import { submitApplicationAction } from "@/lib/actions";
import type { Listing } from "@/db/schema";

export function ApplyForm({ listing }: { listing: Listing }) {
  return (
    <ActionForm
      action={submitApplicationAction}
      submitLabel={`Submit application for ${listing.name}`}
      onSuccessRedirect="/adopter"
    >
      <input type="hidden" name="listingId" value={listing.id} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="homeType">Home type</label>
          <select id="homeType" name="homeType" className="input" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {HOME_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="experienceYears">Years of dog experience</label>
          <input
            id="experienceYears"
            name="experienceYears"
            type="number"
            min={0}
            max={60}
            defaultValue={0}
            className="input"
            required
          />
        </div>
      </div>

      <fieldset className="mt-4 grid gap-2 sm:grid-cols-3">
        <legend className="label">Your home</legend>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="hasYard" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Secure yard / garden
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="hasChildren" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Children at home
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2.5 text-sm">
          <input type="checkbox" name="hasOtherPets" className="h-4 w-4 rounded border-cream-300 text-forest-700" />
          Other pets
        </label>
      </fieldset>

      <div className="mt-4">
        <label className="label" htmlFor="message">Why is your home right for {listing.name}?</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          minLength={40}
          required
          className="input"
          placeholder="Tell PLF about your daily routine, fencing, exercise plans and who will care for the dog…"
        />
        <p className="mt-1.5 text-[11px] text-forest-900/55">
          This is read by the PLF case manager and summarised to the rehomer. Your contact details stay private.
        </p>
      </div>

      <label className="mt-4 flex items-start gap-3 rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900">
        <input
          type="checkbox"
          name="acceptEscrow"
          required
          className="mt-0.5 h-4 w-4 rounded border-forest-300 text-forest-700"
        />
        <span>
          I understand the adoption fee is paid into PLF escrow and only released to the rehomer after the vet
          clearance is verified and the handover is completed. I accept the 10% PLF service fee.
        </span>
      </label>
    </ActionForm>
  );
}
