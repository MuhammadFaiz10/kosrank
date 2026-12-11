"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Building2,
  Calculator,
  Compass,
  Database,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { KosCard } from "@/components/cards/KosCard";
import { KosMiniMap, type MiniMapPoint } from "@/components/KosMiniMap";
import { Reveal } from "@/components/Reveal";

export interface LandingKosItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  roomSize: string;
  address: string;
  campus: string;
  genderType: string;
  latitude: number;
  longitude: number;
  score: number;
  distanceMeters: number;
  image: string | null;
}

interface LandingPageInteractiveProps {
  initialKos: LandingKosItem[];
  totalKos: number;
  criteriaCount: number;
}

const UBSI = { lat: -6.3685, lng: 106.8335, label: "UBSI Margonda" };

// Foto cadangan asli dari template Brick, dipakai hanya bila katalog belum punya foto.
const FALLBACK_HERO_IMG =
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=2000&q=85";
const FALLBACK_ABOUT_IMG =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85";
const FALLBACK_BANNER_IMG =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85";

const CHIP_LOKASI = ["Beji", "Cinere", "Cimanggis", "Limo", "Pancoran Mas", "Sukmajaya"];

const PILLARS = [
  {
    icon: Database,
    title: "Data kos riil sekitar UBSI",
    detail:
      "Katalog berisi kos asli di sekitar Depok dengan harga dan fasilitas yang tercatat rapi.",
  },
  {
    icon: Compass,
    title: "Estimasi jarak akurat ke kampus",
    detail:
      "Jarak setiap kos dihitung ke titik acuan UBSI Margonda, lengkap dengan estimasi waktu jalan kaki.",
  },
  {
    icon: MessageCircle,
    title: "Booking & chat langsung",
    detail:
      "Ajukan sewa atau ngobrol dulu dengan pemilik kos, semuanya dari satu aplikasi.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara mencari kos yang pas?",
    a: "Gunakan filter area, harga, dan fasilitas di halaman Cari Kos. Aktifkan Prioritas Kamu untuk mengurutkan kos sesuai yang paling kamu utamakan, misalnya harga hemat atau dekat kampus, lalu buka detail kos yang menarik.",
  },
  {
    q: "Bagaimana cara mengajukan sewa?",
    a: "Buka halaman kos pilihanmu, klik Ajukan Sewa, lalu tentukan tanggal mulai dan durasi sewa. Pengajuan diteruskan ke pengelola kos dan statusnya bisa kamu pantau di halaman Booking Saya.",
  },
  {
    q: "Bisa ngobrol dulu dengan pemilik kos?",
    a: "Bisa. Di halaman kos ada tombol chat untuk bertanya langsung kepada pemilik, misalnya soal ketersediaan kamar atau aturan kos, sebelum kamu memutuskan survei.",
  },
  {
    q: "Apakah pembayaran dilakukan lewat PilKos?",
    a: "Tidak. PilKos membantu kamu mencari, membandingkan, dan mengajukan sewa. Pembayaran serta kesepakatan lainnya dilakukan langsung antara kamu dan pengelola kos.",
  },
  {
    q: "Seberapa akurat jarak ke kampus?",
    a: "Jarak dihitung dari koordinat kos ke titik acuan UBSI Margonda, ditampilkan dalam meter atau kilometer beserta estimasi waktu jalan kaki di halaman setiap kos.",
  },
];

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const gridItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function LandingPageInteractive({
  initialKos,
  totalKos,
  criteriaCount,
}: LandingPageInteractiveProps) {
  const [chipAktif, setChipAktif] = useState("");
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const reduce = useReducedMotion();

  const areaKos = (k: LandingKosItem) => k.address.split(",")[0].trim();

  // Katalog yang dilihat = chip area + kata kunci dari kartu pencarian hero (filter live di sisi klien).
  const katalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialKos
      .filter((k) => (chipAktif ? areaKos(k) === chipAktif : true))
      .filter(
        (k) =>
          !q ||
          k.name.toLowerCase().includes(q) ||
          k.address.toLowerCase().includes(q) ||
          k.campus.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [chipAktif, query, initialKos]);

  const terdekat = useMemo(
    () => [...initialKos].sort((a, b) => a.distanceMeters - b.distanceMeters).slice(0, 4),
    [initialKos]
  );

  const mapPoints: MiniMapPoint[] = terdekat.map((k) => ({
    name: k.name.length > 22 ? `${k.name.slice(0, 22)}...` : k.name,
    lat: k.latitude,
    lng: k.longitude,
    distanceMeters: k.distanceMeters,
  }));

  // Empat kos teratas sesuai urutan rekomendasi (data SAW nyata).
  const teratas = useMemo(() => initialKos.slice(0, 4), [initialKos]);

  const heroImg = initialKos[0]?.image || FALLBACK_HERO_IMG;
  const aboutImg = initialKos[1]?.image || FALLBACK_ABOUT_IMG;
  const bannerImg = initialKos[2]?.image || FALLBACK_BANNER_IMG;

  const motionProps = reduce ? { initial: false as const } : { initial: "hidden" as const };

  const scrollToKatalog = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById("katalog")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="flex flex-col font-sans text-ink bg-white">
      {/* Hero full-bleed */}
      <section className="relative w-full min-h-[640px] lg:min-h-[720px] flex items-center overflow-hidden">
        <img
          src={heroImg}
          alt="Interior kos di sekitar kampus UBSI Margonda"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(20, 18, 15, 0.56) 0%, rgba(20, 18, 15, 0.34) 48%, rgba(20, 18, 15, 0.12) 100%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-16 lg:py-24">
          <div className="max-w-[540px]">
            <h1 className="text-white text-[2.35rem] sm:text-[3.25rem] lg:text-[3.65rem] font-medium leading-[1.13] tracking-[-0.02em]">
              Temukan kos terbaik di sekitar UBSI Margonda
            </h1>

            <p className="text-white/90 text-[14.5px] sm:text-[15.5px] leading-[1.65] mt-5 max-w-[470px]">
              Bandingkan {totalKos} kos sekitar Depok dari harga, fasilitas, jarak kampus, sampai rating.
              Rekomendasinya dihitung otomatis, tinggal pilih yang paling pas.
            </p>

            <div className="mt-8">
              <Link
                href="/explore"
                className="inline-flex items-center gap-3 px-6 py-3.5 border border-white/60 text-white text-[13.5px] font-medium hover:bg-white hover:text-ink transition-colors"
              >
                <span>Jelajahi Kos</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Kartu pencarian mengambang */}
            <form onSubmit={scrollToKatalog} className="mt-11 bg-white p-6 sm:p-8 max-w-[465px] shadow-[0_20px_50px_rgba(0,0,0,0.16)]">
              <div className="flex items-center gap-3 pb-3 border-b border-hairline">
                <MapPin className="w-4 h-4 text-ink/75 shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari kos, area, atau kampus..."
                  aria-label="Cari kos, area, atau kampus"
                  className="w-full text-[13px] text-ink placeholder:text-muted bg-transparent"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-skycta hover:bg-skyctahover text-ink text-[13.5px] font-medium py-3.5 px-6 transition-colors cursor-pointer mt-5"
              >
                Cari Kos
              </button>

              <div className="mt-6 pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-medium text-ink">
                <span className="inline-flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-ink/75" aria-hidden="true" />
                  <span>{totalKos} Kos Terdata</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-ink/75" aria-hidden="true" />
                  <span>{criteriaCount || 5} Kriteria Dinilai</span>
                </span>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Editorial dua baris: cara PilKos menyusun rekomendasi */}
      <section className="py-20 lg:py-28 bg-white border-b border-hairline">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 space-y-20 lg:space-y-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden aspect-[4/4.2] bg-surface">
                <img
                  src={aboutImg}
                  alt="Interior kamar kos"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-medium leading-[1.18] tracking-[-0.02em] text-ink">
                Urutan kos dihitung dari bobot yang kamu pilih sendiri.
              </h2>
              <p className="text-[15px] text-body leading-[1.7]">
                Metode SAW membandingkan harga, fasilitas, jarak kampus, dan rating setiap kos, lalu
                mengurutkannya sesuai prioritas yang kamu atur. Bukan hasil tebakan, setiap skor bisa
                dilacak ke datanya.
              </p>
              <div className="pt-2">
                <Link
                  href="/rekomendasi"
                  className="inline-flex items-center px-6 py-3.5 border border-ink text-ink text-[13.5px] font-medium hover:bg-ink hover:text-white transition-colors"
                >
                  Lihat Rekomendasi
                </Link>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
              <h3 className="text-2xl sm:text-3xl font-medium leading-snug tracking-[-0.015em] text-ink">
                Data kos riil di sekitar kampus
              </h3>
              <p className="text-[15px] text-body leading-[1.7]">
                Katalog berisi {totalKos} kos asli di sekitar Depok dengan {criteriaCount || 5} kriteria
                penilaian. Setiap kos punya estimasi jarak ke titik acuan UBSI Margonda beserta waktu
                jalan kaki, jadi kamu tahu seberapa dekat sebelum survei.
              </p>
            </div>
            <div className="lg:col-span-7 order-1 lg:order-2">
              <div className="overflow-hidden aspect-[16/10] bg-surface">
                <img
                  src={heroImg}
                  alt="Fasad kos di sekitar Depok"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilihan teratas */}
      <section className="py-20 lg:py-28 bg-surface/60 border-b border-hairline">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-medium tracking-[-0.02em] text-ink">
                Pilihan Kos Teratas
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center px-6 py-3.5 border border-ink text-ink text-[13.5px] font-medium hover:bg-ink hover:text-white transition-colors self-start sm:self-auto"
            >
              Lihat Semua Kos
            </Link>
          </div>

          <motion.div
            {...motionProps}
            animate={reduce ? undefined : "show"}
            variants={gridVariants}
            className="grid md:grid-cols-2 gap-8"
          >
            {teratas.map((k) => (
              <motion.div key={k.id} variants={gridItem} className="min-w-0">
                <KosCard
                  kos={{
                    id: k.id,
                    name: k.name,
                    slug: k.slug,
                    price: k.price,
                    roomSize: k.roomSize,
                    address: k.address,
                    genderType: k.genderType,
                    campus: k.campus,
                    image: k.image,
                  }}
                  dynamicScore={k.score}
                  distanceMeters={k.distanceMeters}
                />
              </motion.div>
            ))}
            {teratas.length === 0 && (
              <p className="col-span-full text-[13px] text-body py-12 text-center bg-white border border-hairline">
                Belum ada kos terdata. Jalankan seeder untuk mengisi katalog.
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Tiga pilar: layout asimetris 5/7 (1 blok utama + 2 baris fitur) */}
      <section className="py-20 lg:py-28 bg-white border-b border-hairline">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-medium tracking-[-0.02em] text-ink">
                Yang Kami Kerjakan
              </h2>
              <p className="text-[15px] text-body leading-[1.7]">
                Dari pendataan kos sekitar kampus sampai pengajuan sewa, setiap tahap dibuat ringkas
                agar kamu bisa membandingkan pilihan tanpa menebak-nebak.
              </p>
              <div className="pt-1">
                <Link
                  href="/rekomendasi"
                  className="inline-block text-[13.5px] font-medium text-skytext underline underline-offset-4 hover:text-ink transition-colors"
                >
                  Atur bobot prioritas SAW
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {(() => {
                const UtamaIcon = PILLARS[0].icon;
                return (
                  <Reveal delay={0} y={18}>
                    <div className="p-7 sm:p-8 border border-hairline bg-surface space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <UtamaIcon className="w-5 h-5 text-ink shrink-0" aria-hidden="true" />
                          <h3 className="font-semibold text-xl text-ink">{PILLARS[0].title}</h3>
                        </div>
                        <span className="text-xs font-medium text-body shrink-0">
                          {totalKos} kos terdata
                        </span>
                      </div>
                      <p className="text-[15px] text-body leading-relaxed">{PILLARS[0].detail}</p>
                    </div>
                  </Reveal>
                );
              })()}

              <div className="divide-y divide-hairline border-y border-hairline bg-white">
                {PILLARS.slice(1).map((p, i) => (
                  <Reveal key={p.title} delay={(i + 1) * 0.08} y={16}>
                    <div className="py-6 flex items-start gap-4">
                      <p.icon className="w-5 h-5 text-ink shrink-0 mt-1" aria-hidden="true" />
                      <div className="space-y-1.5">
                        <h3 className="font-semibold text-lg text-ink">{p.title}</h3>
                        <p className="text-sm text-body leading-relaxed">{p.detail}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Katalog dengan filter live */}
      <section id="katalog" className="py-20 lg:py-28 bg-surface/60 border-b border-hairline scroll-mt-[68px]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-medium tracking-[-0.02em] text-ink">
                Kos di Sekitar Kampus
              </h2>
              {query.trim() && (
                <p className="text-sm text-body mt-2">
                  Menampilkan {katalog.length} kos untuk &quot;{query.trim()}&quot;
                </p>
              )}
            </div>
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="px-4 py-3 border border-hairline bg-white text-xs font-medium text-ink hover:bg-surface transition-colors cursor-pointer self-start sm:self-auto"
              >
                Hapus Pencarian
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap mb-8" role="group" aria-label="Filter area">
            <ChipAktif label="Semua" aktif={chipAktif === ""} onClick={() => setChipAktif("")} reduce={reduce} />
            {CHIP_LOKASI.map((lok) => (
              <ChipAktif
                key={lok}
                label={lok}
                aktif={chipAktif === lok}
                onClick={() => setChipAktif(lok)}
                reduce={reduce}
              />
            ))}
          </div>

          <motion.div
            {...motionProps}
            animate={reduce ? undefined : "show"}
            variants={gridVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {katalog.map((k) => (
              <motion.div key={k.id} variants={gridItem} layout className="min-w-0">
                <KosCard
                  kos={{
                    id: k.id,
                    name: k.name,
                    slug: k.slug,
                    price: k.price,
                    roomSize: k.roomSize,
                    address: k.address,
                    genderType: k.genderType,
                    campus: k.campus,
                    image: k.image,
                  }}
                  dynamicScore={k.score}
                  distanceMeters={k.distanceMeters}
                />
              </motion.div>
            ))}
            {katalog.length === 0 && (
              <p className="col-span-full text-center text-[13px] text-body py-12 bg-white border border-hairline">
                Tidak ada kos yang cocok dengan pencarian atau area ini. Coba kata kunci atau area lain.
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Split: peta sekitar kampus + FAQ */}
      <section className="py-20 lg:py-28 bg-white border-b border-hairline">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-ink">
                Kos terdekat dalam sekali pandang
              </h2>
              <p className="text-[15px] text-body leading-[1.7]">
                Empat kos dengan jarak terdekat dari titik acuan UBSI Margonda. Jarak ini jadi salah satu
                hal yang kami pertimbangkan saat menyusun rekomendasi.
              </p>
              <KosMiniMap center={UBSI} points={mapPoints} />
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-ink">
                Pertanyaan yang sering ditanya
              </h2>

              <div className="mt-8 divide-y divide-hairline border-y border-hairline bg-white px-6">
                {FAQ_ITEMS.map((item, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={item.q} className="py-5">
                      <button
                        onClick={() => setOpenFaq(open ? null : i)}
                        aria-expanded={open}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="font-semibold text-base sm:text-lg text-ink group-hover:text-skytext transition-colors">
                          {item.q}
                        </span>
                        <motion.span
                          animate={{ rotate: open ? 45 : 0 }}
                          transition={{ duration: reduce ? 0 : 0.2 }}
                          className="text-xl text-ink shrink-0"
                          aria-hidden="true"
                        >
                          +
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            key="isi"
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduce ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.28, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <p className="pt-3 text-sm text-body leading-relaxed">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Banner gelap CTA */}
      <section className="py-20 lg:py-28 bg-surface/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14">
          <div className="bg-dark text-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-medium leading-tight">
                Siap pindah ke kos yang pas? Mulai dari sini.
              </h3>
              <div>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-3 px-6 py-3.5 bg-skycta hover:bg-skyctahover text-ink text-[13.5px] font-medium transition-colors"
                >
                  <span>Mulai Cari Kos</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden aspect-[16/10] bg-dark">
                <img
                  src={bannerImg}
                  alt="Kos di sekitar Depok"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* penanda jumlah katalog untuk pembaca layar */}
      <p className="sr-only">{totalKos} kos terdaftar</p>
    </div>
  );
}

function ChipAktif({
  label,
  aktif,
  onClick,
  reduce,
}: {
  label: string;
  aktif: boolean;
  onClick: () => void;
  reduce: boolean | null;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={aktif}
      className={`relative text-[12px] font-medium px-4 py-2 border transition-colors cursor-pointer ${
        aktif ? "border-ink text-white" : "border-hairline bg-white text-body hover:border-ink hover:text-ink"
      }`}
    >
      {aktif && !reduce && (
        <motion.span
          layoutId="chip-aktif-landing"
          className="absolute inset-0 bg-ink"
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
      )}
      {aktif && reduce && <span className="absolute inset-0 bg-ink" />}
      <span className="relative z-10">{label}</span>
    </button>
  );
}
