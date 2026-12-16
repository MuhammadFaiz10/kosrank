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
      className="block h-full focus-visible:outline-2 focus-visible:outline-crimson"
    >
      <article className="group h-full flex flex-col bg-paper border-[1.5px] border-ink overflow-hidden text-left transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#1A1512]">
        {/* Foto berbingkai koran */}
        <div className="relative aspect-[4/3] bg-surface border-b-[1.5px] border-ink overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Foto ${kos.name}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover sepia-[0.14] contrast-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:sepia-0"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted">
              <MapPin className="w-8 h-8" aria-hidden="true" />
              <span className="text-[11px] font-mono">Belum ada foto</span>
            </div>
          )}

          {tier && (
            <span
              className={`absolute top-3 left-3 text-[11px] font-mono font-bold uppercase tracking-[0.04em] px-2.5 py-1 border border-ink ${tier.className}`}
            >
              {tier.label}
            </span>
          )}

          <span className="absolute top-3 right-3 bg-dark/90 text-cream border border-cream/30 text-[11px] font-mono font-semibold uppercase px-2.5 py-1">
            {GENDER_LABEL[kos.genderType] ?? kos.genderType}
          </span>
        </div>

        {/* Konten bergaya cetak vintage */}
        <div className="flex flex-col flex-1 min-w-0 p-4 sm:p-5">
          <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-crimson">
            {area}
          </p>
          <h3 className="font-display font-bold text-[17px] leading-snug text-ink truncate mt-1">
            {kos.name}
          </h3>

          <div className="flex items-center gap-2.5 text-[11.5px] text-body mt-1.5">
            {kos.rating != null && (
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-star text-star" aria-hidden="true" />
                <span className="font-mono font-bold text-ink">{kos.rating.toFixed(1)}</span>
              </span>
            )}
            {distanceLabel && (
              <span className="font-mono text-[11px]">
                {distanceLabel} dari {distanceReferenceLabel}
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 mt-auto pt-3.5 border-t border-ink/25">
            <div className="min-w-0">
              {score != null && (
                <span className="inline-flex items-center font-mono text-[11px] font-bold px-2 py-0.5 bg-surface border border-ink/40 text-ink">
                  SAW {score.toFixed(4)}
                </span>
              )}
            </div>
            <p className="text-right flex-shrink-0">
              <span className="font-display font-extrabold text-[16px] text-ink">
                Rp{kos.price.toLocaleString("id-ID")}
              </span>
              <span className="block font-mono text-[10px] text-muted">/bulan</span>
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}
