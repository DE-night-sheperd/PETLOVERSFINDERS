"use client";

import { useState } from "react";

/** Dog photo with a graceful, on-brand fallback if the remote image is unavailable. */
export function DogImage({
  src,
  alt,
  className = "",
  ratio = "aspect-[4/3]",
  sizes = "(max-width: 768px) 100vw, 400px",
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  ratio?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-cream-200 ${ratio} ${className}`}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-forest-100 to-cream-200 text-forest-700">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 opacity-60" aria-hidden="true">
            <ellipse cx="7" cy="8" rx="2.1" ry="2.8" />
            <ellipse cx="12" cy="6" rx="2.1" ry="2.9" />
            <ellipse cx="17" cy="8" rx="2.1" ry="2.8" />
            <path d="M12 11c3.2 0 6 2.6 6 5.4 0 1.9-1.5 3-3.2 2.6-1.4-.3-2.2-.5-2.8-.5s-1.4.2-2.8.5C7.5 19.4 6 18.3 6 16.4 6 13.6 8.8 11 12 11Z" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-wide">Photo coming soon</span>
        </div>
      )}
    </div>
  );
}
