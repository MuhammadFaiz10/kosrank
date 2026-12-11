"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { fitTier } from "@/lib/fit-tier";

interface KosGalleryProps {
  images: string[];
  name: string;
  score?: number | null;
}

export function KosGallery({ images, name, score }: KosGalleryProps) {
  const [active, setActive] = useState(0);
  const main = images[active];
  const tier = fitTier(score);

  return (
    <div className="space-y-4">
      <div className="aspect-square bg-surface border border-hairline overflow-hidden flex items-center justify-center relative">
        {main ? (
          <img src={main} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted">
            <MapPin className="w-16 h-16" aria-hidden="true" />
            <span className="text-xs">Foto Kos Tidak Tersedia</span>
          </div>
        )}

        {tier && (
          <div
            className={`absolute top-3.5 left-3.5 text-xs font-medium px-3 py-1 ${tier.className}`}
          >
            {tier.label}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.slice(0, 4).map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Lihat foto ${i + 1} dari ${name}`}
              className={`aspect-square bg-surface cursor-pointer overflow-hidden p-0.5 transition-all ${
                i === active ? "border-2 border-ink" : "border border-hairline opacity-60 hover:opacity-100"
              }`}
            >
              <img src={url} alt={`${name} foto ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
