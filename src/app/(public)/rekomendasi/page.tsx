import { calculateDynamicSAW } from "@/features/saw/engine";
import { KosCard } from "@/components/cards/KosCard";
import { Reveal } from "@/components/Reveal";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";

export const metadata = {
  title: "Rekomendasi Untukmu | PilKos",
  description:
    "Pilihan kos paling cocok di sekitar UBSI Margonda, diurutkan otomatis dari harga, fasilitas, jarak kampus, ukuran kamar, dan rating.",
};

export default async function RekomendasiPage() {
  const recommendations = await calculateDynamicSAW();
  const top = recommendations.slice(0, 12);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10 lg:py-14 text-left text-ink">
      <p className="text-xs uppercase tracking-[0.12em] text-muted font-medium">Untukmu</p>
      <h1 className="font-display font-medium text-[30px] md:text-[38px] leading-[1.15] tracking-[-0.02em] text-ink mt-2">
        Rekomendasi Untukmu
      </h1>
      <p className="text-[13.5px] text-body mt-2 max-w-3xl leading-relaxed">
        Kos yang paling cocok di sekitar UBSI Margonda, diurutkan otomatis dengan mempertimbangkan harga,
        fasilitas, jarak kampus, ukuran kamar, dan rating. Persentase kecocokan menunjukkan sejauh mana satu
        kos unggul dibanding kos lain di katalog.
      </p>

      {top.length > 0 ? (
        <Reveal className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7 mt-8">
          {top.map((item) => (
            <KosCard
              key={item.kos.id}
              kos={{
                id: item.kos.id,
                name: item.kos.name,
                slug: item.kos.slug,
                price: item.kos.price,
                roomSize: item.kos.roomSize,
                address: item.kos.address,
                genderType: item.kos.genderType,
                campus: item.kos.campus,
                rating: item.kos.rating,
                image: item.kos.images[0]?.url || null,
              }}
              dynamicScore={item.score}
              distanceMeters={item.distanceMeters}
            />
          ))}
        </Reveal>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-surface border border-hairline text-body mt-8">
          <Compass className="w-12 h-12 mb-3 opacity-30" aria-hidden="true" />
          <p className="font-display font-semibold text-[14px] text-ink">Rekomendasi belum tersedia</p>
          <p className="text-xs mt-0.5">Katalog masih kosong. Coba jelajahi daftar kos terlebih dahulu.</p>
        </div>
      )}

      <div className="mt-8 bg-white border border-hairline p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13px] text-body leading-relaxed max-w-xl">
          Ingin urutan yang benar-benar sesuai selera? Atur <span className="font-semibold text-ink">Prioritas
          Kamu</span> di halaman Cari Kos, misalnya utamakan harga hemat atau dekat kampus.
        </p>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 h-10 px-5 bg-skycta hover:bg-skyctahover text-ink text-[13px] font-semibold transition-colors flex-shrink-0"
        >
          Atur Prioritas Kamu
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
