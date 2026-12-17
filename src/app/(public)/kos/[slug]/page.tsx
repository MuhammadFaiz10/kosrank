import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { MapPin, Star, Check, Compass, Award, Footprints, BadgeCheck } from "lucide-react";
import Link from "next/link";
import { BuyBox } from "@/components/kos/BuyBox";
import { KosGallery } from "@/components/kos/KosGallery";
import { KosMiniMap, type MiniMapPoint } from "@/components/KosMiniMap";
import { calculateDistance, UBSI_MARGONDA_COORDS } from "@/features/saw/scorers";
import { fitTier } from "@/lib/fit-tier";

export default async function KosDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [kos, avgPriceAgg] = await Promise.all([
    prisma.kos.findUnique({
      where: { slug },
      include: {
        facilities: { include: { facility: true } },
        images: true,
      },
    }),
    prisma.kos.aggregate({ _avg: { price: true } }),
  ]);

  if (!kos) notFound();

  const genderLabel: Record<string, string> = {
    PUTRA: "Putra", PUTRI: "Putri", CAMPUR: "Campur",
  };

  const roomFacilities = kos.facilities.filter((f) => f.facility.type === "ROOM");
  const publicFacilities = kos.facilities.filter((f) => f.facility.type === "PUBLIC");

  // Jarak nyata dari koordinat kos ke titik acuan UBSI Margonda (± 80 m per menit jalan kaki)
  const distanceMeters = calculateDistance(
    kos.latitude,
    kos.longitude,
    UBSI_MARGONDA_COORDS.lat,
    UBSI_MARGONDA_COORDS.lng
  );
  const walkMinutes = Math.max(1, Math.round(distanceMeters / 80));
  const distanceLabel =
    distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)} km` : `${Math.round(distanceMeters)} m`;

  const avgPrice = avgPriceAgg._avg.price ?? null;
  const facilityCount = kos.facilities.length;
  const tier = fitTier(kos.finalScore);

  // Alasan kecocokan: hanya ditampilkan jika datanya benar-benar mendukung
  const reasons: string[] = [];
  if (walkMinutes <= 20) {
    reasons.push(`Hanya ± ${walkMinutes} menit jalan kaki ke UBSI Margonda.`);
  }
  if (avgPrice != null && kos.price < avgPrice) {
    reasons.push(
      `Harga Rp${kos.price.toLocaleString("id-ID")}/bulan, di bawah rata-rata katalog (Rp${Math.round(avgPrice).toLocaleString("id-ID")}).`
    );
  }
  if (facilityCount >= 8) {
    reasons.push(`Fasilitas lengkap: ${facilityCount} fasilitas tercatat di katalog.`);
  }
  if (kos.rating != null && kos.rating >= 4) {
    reasons.push(`Rating ${kos.rating.toFixed(1)}/5 pada data katalog.`);
  }

  const mapPoints: MiniMapPoint[] = [
    {
      name: kos.name.length > 22 ? `${kos.name.slice(0, 22)}...` : kos.name,
      lat: kos.latitude,
      lng: kos.longitude,
      distanceMeters,
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10 text-ink text-left">
      {/* ─── Breadcrumb ─── */}
      <div className="flex items-center gap-1.5 text-[13px] text-body mb-4">
        <Link href="/explore" className="hover:text-ink transition-colors">
          Cari Kos
        </Link>
        <span>/</span>
        <span className="text-body">{kos.campus}</span>
        <span>/</span>
        <span className="font-semibold text-ink truncate max-w-[200px]">{kos.name}</span>
      </div>

      {/* Main 3-column Layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* LEFT COLUMN: Gallery (lg:col-span-4) */}
        <div className="lg:col-span-4">
          <KosGallery images={kos.images.map((i) => i.url)} name={kos.name} score={kos.finalScore} />
        </div>

        {/* MIDDLE COLUMN: Details & Description (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h1 className="font-display text-[22px] md:text-[26px] leading-tight font-medium tracking-[-0.02em] text-ink mb-1.5">
              {kos.name}
            </h1>

            {/* Campus Link */}
            <div className="text-[13px] text-ink font-semibold flex items-center gap-1 mb-2">
              <MapPin className="w-4 h-4 text-body" aria-hidden="true" />
              <span>Area Dekat {kos.campus}</span>
            </div>

            {/* Rating & kecocokan */}
            <div className="flex items-center gap-2.5 text-[13px] border-b border-hairline pb-3 mb-3 flex-wrap">
              {kos.rating != null && (
                <>
                  <span className="font-bold text-star">{kos.rating.toFixed(1)}</span>
                  <div className="flex items-center text-star" aria-hidden="true">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < Math.round(kos.rating!) ? "fill-star text-star" : "text-hairline"}`}
                      />
                    ))}
                  </div>
                </>
              )}
              {tier && (
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 ${tier.className}`}
                >
                  {tier.label}
                </span>
              )}
              <span className="text-body text-[12px]">
                {distanceLabel} dari UBSI Margonda
              </span>
            </div>
          </div>

          {/* Details Overview list */}
          <div className="text-[13px] space-y-2 text-ink border-b border-hairline pb-4">
            <div className="grid grid-cols-3">
              <span className="text-body">Tipe Kos</span>
              <span className="col-span-2 font-semibold text-ink">{genderLabel[kos.genderType] ?? kos.genderType}</span>
            </div>
            <div className="grid grid-cols-3">
              <span className="text-body">Ukuran Kamar</span>
              <span className="col-span-2 font-semibold">{kos.roomSize}</span>
            </div>
            <div className="grid grid-cols-3">
              <span className="text-body">Jarak ke Kampus</span>
              <span className="col-span-2 font-semibold flex items-center gap-1.5">
                <Footprints className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
                {distanceLabel} · ± {walkMinutes} menit jalan kaki
              </span>
            </div>
            <div className="grid grid-cols-3">
              <span className="text-body">Alamat</span>
              <span className="col-span-2 text-body">{kos.address}</span>
            </div>
          </div>

          {/* Kenapa cocok untuk mahasiswa (hanya alasan dari data nyata) */}
          {reasons.length > 0 && (
            <div className="bg-surface border border-hairline p-4">
              <h4 className="font-display font-semibold text-[14px] text-ink flex items-center gap-1.5 mb-2">
                <BadgeCheck className="w-4 h-4 text-ink" aria-hidden="true" />
                Kenapa kos ini cocok buat mahasiswa
              </h4>
              <ul className="space-y-1.5">
                {reasons.map((r) => (
                  <li key={r} className="flex items-start gap-1.5 text-[12.5px] text-body">
                    <Check className="w-3.5 h-3.5 text-ink mt-0.5 stroke-[3] flex-shrink-0" aria-hidden="true" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* About this kos (Description) */}
          <div className="space-y-1.5 text-[13px]">
            <h4 className="font-display font-semibold text-[15px]">Tentang Kos Ini</h4>
            <p className="text-body leading-relaxed">{kos.description}</p>
          </div>

          {/* Facilities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-hairline pt-4">
            {roomFacilities.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-display font-semibold text-[13px] text-ink">Fasilitas Kamar</h4>
                <ul className="space-y-1.5 text-[12px] text-body">
                  {roomFacilities.map((f) => (
                    <li key={f.id} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-ink mt-0.5 stroke-[3]" aria-hidden="true" />
                      <span>{f.facility.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {publicFacilities.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-display font-semibold text-[13px] text-ink">Fasilitas Bersama</h4>
                <ul className="space-y-1.5 text-[12px] text-body">
                  {publicFacilities.map((f) => (
                    <li key={f.id} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-ink mt-0.5 stroke-[3]" aria-hidden="true" />
                      <span>{f.facility.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Estimasi biaya, link Mamikos & info pendukung (lg:col-span-3, sticky) */}
        <div className="lg:col-span-3 lg:sticky lg:top-28 space-y-4">
          <BuyBox
            kosId={kos.id}
            kosName={kos.name}
            price={kos.price}
            isActive={kos.isActive}
            booking_url={kos.booking_url}
          />

          {/* Rekomendasi (dari mesin rekomendasi, dibungkus bahasa konsumen) */}
          {tier && (
            <div className="bg-paper border-[1.5px] border-ink p-4 text-left">
              <div className="flex items-center gap-1.5 text-crimson font-semibold text-[13px] mb-2">
                <Award className="w-4 h-4 text-crimson" aria-hidden="true" />
                <span>Rekomendasi</span>
              </div>
              <div className="font-display text-[18px] font-bold text-ink">
                {tier.label} untuk mahasiswa
              </div>
              <div className="mt-3 pt-3 border-t border-ink/25 text-[11px] text-body leading-relaxed">
                Dipilih berdasarkan harga, fasilitas, jarak ke UBSI Margonda, ukuran kamar, dan rating.
              </div>
            </div>
          )}

          {/* Peta lokasi (peta asli, titik acuan UBSI) */}
          <div className="bg-paper border-[1.5px] border-ink p-4 text-left">
            <h4 className="font-display font-semibold text-[13px] text-ink mb-2.5 flex items-center gap-1">
              <Compass className="w-4 h-4 text-ink" aria-hidden="true" />
              Peta Lokasi
            </h4>
            <KosMiniMap
              center={{ lat: UBSI_MARGONDA_COORDS.lat, lng: UBSI_MARGONDA_COORDS.lng, label: "UBSI Margonda" }}
              points={mapPoints}
            />
            <p className="text-[11px] text-body mt-2 leading-tight">
              {kos.address}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
