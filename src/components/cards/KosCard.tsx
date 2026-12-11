import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { fitTier } from "@/lib/fit-tier";

interface KosCardProps {
  kos: {
    id: string;
    name: string;
    slug: string;
    price: number;
    roomSize: string;
    address: string;
    genderType: string;
    campus: string;
    rating?: number | null;
    finalScore?: number | null;
    ranking?: number | null;
    image?: string | null;
    images?: { url: string }[];
  };
  distanceMeters?: number;
  distanceReferenceLabel?: string;
  dynamicScore?: number;
}

const GENDER_LABEL: Record<string, string> = {
  PUTRA: "Putra",
  PUTRI: "Putri",
  CAMPUR: "Campur",
};

export function KosCard({
  kos,
  distanceMeters,
  distanceReferenceLabel = "UBSI",
  dynamicScore,
}: KosCardProps) {
  const imageUrl = kos.image || (kos.images && kos.images[0]?.url);
  const area = kos.address.split(",")[0].trim();
  const score = dynamicScore ?? kos.finalScore;
  const tier = fitTier(score);
  const distanceLabel =
    distanceMeters === undefined
      ? null
      : distanceMeters >= 1000
        ? `${(distanceMeters / 1000).toFixed(1)} km`
        : `${Math.round(distanceMeters)} m`;

  return (
    <Link
      href={`/kos/${kos.slug}`}
      className="block h-full focus-visible:outline-2 focus-visible:outline-skycta"
    >
      <article className="group h-full flex flex-col bg-white border border-hairline overflow-hidden text-left transition-colors duration-200 hover:border-ink">
        {/* Foto */}
        <div className="relative aspect-[4/3] bg-surface overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Foto ${kos.name}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted">
              <MapPin className="w-8 h-8" aria-hidden="true" />
              <span className="text-[11px]">Belum ada foto</span>
            </div>
          )}

          {tier && (
            <span
              className={`absolute top-3.5 left-3.5 text-xs font-medium px-3 py-1 ${tier.className}`}
            >
              {tier.label}
            </span>
          )}

          <span className="absolute top-3.5 right-3.5 bg-white/95 text-ink text-xs font-medium px-3 py-1">
            {GENDER_LABEL[kos.genderType] ?? kos.genderType}
          </span>
        </div>

        {/* Konten */}
        <div className="flex flex-col flex-1 min-w-0 p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">{area}</p>
          <h3 className="font-display font-semibold text-[16px] leading-snug text-ink truncate mt-0.5">
            {kos.name}
          </h3>

          <div className="flex items-center gap-2.5 text-[11px] text-body mt-1.5">
            {kos.rating != null && (
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-star text-star" aria-hidden="true" />
                <span className="font-semibold text-ink">{kos.rating.toFixed(1)}</span>
              </span>
            )}
            {distanceLabel && <span>{distanceLabel} dari {distanceReferenceLabel}</span>}
          </div>

          <div className="flex items-end justify-between gap-2 mt-auto pt-3.5 border-t border-hairline">
            <div className="min-w-0">
              {tier && tier.label !== "Sangat cocok" && (
                <span
                  className={`inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 ${tier.className}`}
                >
                  {tier.label}
                </span>
              )}
            </div>
            <p className="text-right flex-shrink-0">
              <span className="font-display font-semibold text-[15px] text-ink">
                Rp{kos.price.toLocaleString("id-ID")}
              </span>
              <span className="block text-[10px] text-muted">/bulan</span>
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}
