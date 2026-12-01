import Link from "next/link";
import { DogImage } from "@/components/DogImage";
import { StatusBadge } from "@/components/StatusBadge";
import { LISTING_STATUS, sexLabel, sizeLabel } from "@/lib/constants";
import { ageLabel, rand } from "@/lib/format";
import type { ListingCard } from "@/lib/queries";

export function DogCard({ dog }: { dog: ListingCard }) {
  const status = LISTING_STATUS[dog.status] ?? LISTING_STATUS.live;
  const available = dog.status === "live";

  return (
    <Link
      href={`/dogs/${dog.id}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(17,54,36,0.12)]"
    >
      <div className="relative">
        <DogImage src={dog.imageUrl} alt={`${dog.name}, ${dog.breed}`} />
        <div className="absolute left-3 top-3 flex gap-2">
          <StatusBadge label={status.label} tone={status.tone} className="bg-white/90 backdrop-blur" />
        </div>
        {available ? (
          <div className="absolute bottom-3 right-3 rounded-full bg-forest-900/85 px-3 py-1.5 text-xs font-semibold text-cream-50 backdrop-blur">
            {rand(dog.priceCents)} adoption fee
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl font-semibold text-forest-900">{dog.name}</h3>
          <p className="text-sm text-forest-900/65">{dog.breed}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-forest-800">
          <span className="chip">{sexLabel(dog.sex)}</span>
          <span className="chip">{ageLabel(dog.ageMonths)}</span>
          <span className="chip">{sizeLabel(dog.size)}</span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-forest-900/70">{dog.description}</p>

        <div className="mt-auto flex items-center justify-between border-t border-cream-200 pt-3 text-xs text-forest-900/60">
          <span>
            {dog.city}, {dog.province}
          </span>
          <span className="font-semibold text-forest-700 group-hover:text-clay-600">View dog →</span>
        </div>
      </div>
    </Link>
  );
}
