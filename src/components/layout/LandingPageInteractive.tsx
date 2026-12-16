"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  Compass,
  MapPin,
  Search,
  SlidersHorizontal,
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

const UBSI_POINT = {
  lat: -6.3685,
  lng: 106.8335,
  label: "UBSI Margonda",
};

const SAW_STEPS = [
  {
    num: "01",
    title: "RATING KECOCOKAN",
    detail:
      "Penilaian akurat berdasarkan kriteria harga, fasilitas, ukuran kamar, rating, dan jarak ke kampus.",
  },
  {
    num: "02",
    title: "NORMALISASI MATRIKS",
    detail:
      "Perhitungan matematis metode SAW untuk perbandingan objektif tanpa bias antara kriteria Cost dan Benefit.",
  },
  {
    num: "03",
    title: "PEMBOBOTAN KRITERIA",
    detail:
      "Sesuaikan prioritas kebutuhanmu secara fleksibel dan terukur lewat slider otomatis atau input bobot manual.",
  },
  {
    num: "04",
    title: "PERANKINGAN OTOMATIS",
    detail:
      "Hasil rekomendasi kos terbaik tersusun rapi dari skor preferensi (V) tertinggi secara real-time.",
  },
];

const AREA_FILTERS = ["Semua", "Beji", "Cinere", "Cimanggis", "Sawangan", "Sukmajaya"];

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara mencari kos yang pas?",
    a: "Gunakan filter area, harga, dan fasilitas di halaman Cari Kos, atau buka menu Rekomendasi SAW untuk mengatur bobot kriteriamu sendiri lalu melihat urutan kos paling cocok secara otomatis.",
  },
  {
    q: "Bisakah saya mengatur bobot kriteria sendiri?",
    a: "Bisa. Klik tombol Lihat Rekomendasi untuk masuk ke halaman Rekomendasi SAW, lalu pilih Mode Otomatis (Slider) atau Mode Manual (Total = 1.00) untuk menghitung ulang peringkat dan matriks SAW sesuai prioritasmu.",
  },
  {
    q: "Bagaimana cara memesan kos yang dipilih?",
    a: "Buka halaman detail kos pilihanmu, cek simulasi estimasi biaya sesuai durasi sewa, lalu klik tombol Pesan Kos di Mamikos untuk membuka halaman listing di tab baru.",
  },
  {
    q: "Seberapa akurat jarak ke kampus?",
    a: "Jarak dihitung dari koordinat kos ke titik acuan UBSI Margonda Kampus A, ditampilkan dalam meter atau kilometer beserta estimasi waktu jalan kaki di halaman setiap kos.",
  },
];

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const gridItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
};

export default function LandingPageInteractive({
  initialKos,
  totalKos,
  criteriaCount,
}: LandingPageInteractiveProps) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [heroQuery, setHeroQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState("Semua");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const topFourKos = useMemo(() => initialKos.slice(0, 4), [initialKos]);

  const filteredAreaKos = useMemo(() => {
    if (selectedArea === "Semua") return initialKos.slice(0, 8);
    return initialKos
      .filter((k) => k.address.toLowerCase().includes(selectedArea.toLowerCase()))
      .slice(0, 8);
  }, [initialKos, selectedArea]);

  const mapPoints: MiniMapPoint[] = useMemo(
    () =>
      initialKos.slice(0, 6).map((k) => ({
        name: k.name.length > 22 ? `${k.name.slice(0, 22)}...` : k.name,
        lat: k.latitude,
        lng: k.longitude,
        distanceMeters: k.distanceMeters,
      })),
    [initialKos]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/explore?lokasi=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <div className="w-full text-ink">
      {/* ─── BAGIAN 1: MASTHEAD KORAN VINTAGE (EXACT POSTER2.JPEG) ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 pt-6 sm:pt-10 pb-8">
        <div className="border-t-[3px] border-ink pt-4 pb-5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-crimson font-bold">
            Pameran Digital Kreatif Presents · Edisi 2026
          </p>
          <h1 className="font-display font-black text-[34px] sm:text-[52px] lg:text-[68px] leading-[1.02] tracking-[-0.03em] text-ink uppercase mt-2">
            PILIH KOS UBSI MARGONDA
          </h1>
          <p className="font-display font-bold text-[16px] sm:text-[21px] text-ink mt-2 tracking-[-0.01em]">
            Kelompok: Apollo - 19.7E.01
          </p>
        </div>

        <div className="broadsheet-rule" aria-hidden="true" />

        {/* ─── HERO BROADSHEET: KOLOM EDITORIAL KIRI + POSTER MERAH KANAN (EXACT POSTER.JPEG & POSTER2.JPEG) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8 items-start">
          {/* Kiri: 2 kolom koran ("Apa itu PilKos?" + "Keunggulan Utama") + Kotak Pencarian & Aksi */}
          <div className="lg:col-span-7 flex flex-col gap-7 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              <div className="space-y-3">
                <h2 className="font-display font-extrabold text-[26px] sm:text-[30px] leading-[1.1] text-ink">
                  Apa itu PiLKos?
                </h2>
                <p className="text-[14.5px] text-body leading-[1.7]">
                  Membantu mahasiswa UBSI Margonda memilih kos yang sesuai kebutuhan secara cepat,
                  efektif, dan objektif. Aplikasi web berbasis sistem pendukung keputusan yang
                  menerapkan metode SAW untuk memudahkan mahasiswa menemukan hunian kos terbaik.
                </p>
              </div>

              <div className="space-y-3 sm:border-l sm:border-ink/30 sm:pl-7">
                <h2 className="font-display font-extrabold text-[26px] sm:text-[30px] leading-[1.1] text-ink">
                  Keunggulan Utama
                </h2>
                <p className="text-[14.5px] text-body leading-[1.7]">
                  Menghilangkan tebakan dalam mencari kos. Aplikasi kami mengolah data hunian secara
                  transparan, memberikan rekomendasi objektif yang disesuaikan dengan anggaran,
                  fasilitas, serta jarak ke kampus UBSI Margonda.
                </p>
              </div>
            </div>

            {/* Panel Aksi Utama: Cari Kos & Buka Perhitungan Bobot SAW */}
            <div className="bg-paper poster-frame p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/25 pb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-bold text-crimson">
                  Pencarian Cepat &amp; Kalkulator SAW
                </span>
                <span className="font-mono text-[11px] text-muted">
                  {totalKos} kos aktif · {criteriaCount} kriteria SAW
                </span>
              </div>

              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1 flex items-center gap-2.5 bg-parchment border-[1.5px] border-ink px-3.5 min-h-[46px]">
                  <MapPin className="w-4 h-4 text-crimson shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Ketik area (Beji, Cinere, Cimanggis) atau nama kos..."
                    aria-label="Cari area atau nama kos"
                    className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-muted focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[46px] px-6 bg-crimson hover:bg-crimson-hover text-cream border-[1.5px] border-ink font-display font-bold text-[14px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Cari Kos</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/rekomendasi"
                  className="min-h-[44px] px-5 bg-ink hover:bg-crimson text-cream border-[1.5px] border-ink font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4 text-skycta" aria-hidden="true" />
                  <span>Lihat Rekomendasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  href="/explore"
                  className="min-h-[44px] px-4 bg-parchment hover:bg-surface text-ink border-[1.5px] border-ink font-semibold text-[13px] inline-flex items-center justify-center transition-colors"
                >
                  Jelajahi Semua ({totalKos})
                </Link>
              </div>
            </div>

            {/* Kutipan tulisan tangan bergaya catatan koran */}
            <p className="font-hand text-[22px] sm:text-[25px] text-crimson leading-snug">
              &ldquo;Atur bobot harga, fasilitas, dan jarak sesuai kebutuhanmu. Biar rumus SAW yang
              menghitung skor terbaiknya.&rdquo;
            </p>
          </div>

          {/* Kanan: Bingkai Poster Sinematik Merah PiLKos (exact poster.jpeg) */}
          <div className="lg:col-span-5">
            <div className="poster-crimson poster-frame p-2.5 sm:p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden border-[1.5px] border-cream/35 bg-dark">
                <img
                  src="/images/poster-hero.jpeg"
                  alt="Poster PiLKos — Website Pemilihan Kos Terbaik untuk Mahasiswa UBSI Margonda Kampus A"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 pt-2 border-t border-cream/25 flex items-center justify-between gap-2 px-1 text-[11px] font-mono text-cream">
                <span className="uppercase tracking-[0.1em]">PiLKos · UBSI Margonda</span>
                <span className="text-skycta font-semibold">SPK SAW Real-Time</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── BAGIAN 2: METODE SAW (EXACT 4-COLUMN BROADSHEET STRIP DARI POSTER2.JPEG) ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-8">
        <div className="border-t-[3px] border-b-[3px] border-ink py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display font-black text-[26px] sm:text-[34px] leading-tight tracking-[-0.02em] text-ink uppercase">
                METODE SAW (Simple Additive Weighting)
              </h2>
              <p className="text-[13.5px] text-body mt-1">
                Empat tahapan perhitungan objektif yang bisa kamu uji langsung dengan bobotmu sendiri.
              </p>
            </div>
            <Link
              href="/rekomendasi"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 bg-crimson hover:bg-crimson-hover text-cream border-[1.5px] border-ink text-[13px] font-semibold transition-colors shrink-0 self-start md:self-auto"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Coba Hitung Bobot Sendiri</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-ink/35 text-left">
            {SAW_STEPS.map((step) => (
              <div key={step.num} className="lg:px-6 first:lg:pl-0 last:lg:pr-0 space-y-2.5">
                <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 bg-ink text-cream">
                  TAHAP {step.num}
                </span>
                <h3 className="font-display font-extrabold text-[18px] leading-snug text-ink uppercase">
                  {step.title}
                </h3>
                <p className="text-[13.5px] text-body leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BAGIAN 3: PILIHAN KOS TERATAS (DATA NYATA RANKING SAW) ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 pb-4 border-b-2 border-ink">
            <div className="text-left">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] font-bold text-crimson">
                Peringkat Teratas · Skor SAW Tertinggi
              </p>
              <h2 className="font-display font-black text-[26px] sm:text-[32px] leading-tight text-ink mt-1">
                Pilihan Kos Terbaik Sekitar UBSI
              </h2>
            </div>
            <Link
              href="/rekomendasi"
              className="inline-flex items-center gap-1.5 text-[13px] font-bold text-crimson hover:text-ink underline underline-offset-4 transition-colors"
            >
              <span>Lihat Matriks &amp; Ubah Bobot</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {topFourKos.length > 0 ? (
          <motion.div
            variants={gridVariants}
            initial={reduce ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {topFourKos.map((kos, idx) => (
              <motion.div key={kos.id} variants={gridItem} className="flex flex-col">
                <div className="flex items-center justify-between bg-ink text-cream px-3 py-1.5 text-[11px] font-mono">
                  <span className="font-bold text-skycta">PERINGKAT #{idx + 1}</span>
                  <span>V = {kos.score.toFixed(4)}</span>
                </div>
                <div className="flex-1">
                  <KosCard
                    kos={{
                      id: kos.id,
                      name: kos.name,
                      slug: kos.slug,
                      price: kos.price,
                      roomSize: kos.roomSize,
                      address: kos.address,
                      genderType: kos.genderType,
                      campus: kos.campus,
                      finalScore: kos.score,
                      image: kos.image,
                    }}
                    distanceMeters={kos.distanceMeters}
                    distanceReferenceLabel="UBSI"
                    dynamicScore={kos.score}
                  />
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-paper border-[1.5px] border-ink p-10 text-center text-sm text-body">
            Belum ada data kos aktif di katalog.
          </div>
        )}
      </section>

      {/* ─── BAGIAN 4: KATALOG KOS PER AREA DEPOK ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b-2 border-ink">
          <div className="text-left">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] font-bold text-crimson">
              Katalog Hunian Riil · Depok
            </p>
            <h2 className="font-display font-black text-[26px] sm:text-[32px] leading-tight text-ink mt-1">
              Kos di Sekitar Kampus
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter area Depok">
            {AREA_FILTERS.map((area) => {
              const active = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedArea(area)}
                  className={`min-h-[40px] px-3.5 text-xs font-mono font-bold uppercase tracking-[0.06em] border-[1.5px] border-ink transition-colors cursor-pointer ${
                    active
                      ? "bg-crimson text-cream"
                      : "bg-paper text-ink hover:bg-surface"
                  }`}
                >
                  {area}
                </button>
              );
            })}
          </div>
        </div>

        {filteredAreaKos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredAreaKos.map((kos) => (
              <KosCard
                key={kos.id}
                kos={{
                  id: kos.id,
                  name: kos.name,
                  slug: kos.slug,
                  price: kos.price,
                  roomSize: kos.roomSize,
                  address: kos.address,
                  genderType: kos.genderType,
                  campus: kos.campus,
                  finalScore: kos.score,
                  image: kos.image,
                }}
                distanceMeters={kos.distanceMeters}
                distanceReferenceLabel="UBSI"
                dynamicScore={kos.score}
              />
            ))}
          </div>
        ) : (
          <div className="bg-paper border-[1.5px] border-ink p-10 text-center text-sm text-body">
            Belum ada kos tercatat di area {selectedArea}. Pilih area lain atau lihat semua kos.
          </div>
        )}
      </section>

      {/* ─── BAGIAN 5: PETA LOKASI + FAQ ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Kiri: Peta Acuan UBSI Margonda */}
          <div className="lg:col-span-5 bg-paper poster-frame-sm p-5 text-left space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-ink/25">
              <h2 className="font-display font-extrabold text-[20px] text-ink flex items-center gap-2">
                <Compass className="w-5 h-5 text-crimson" aria-hidden="true" />
                <span>Peta Titik Acuan UBSI</span>
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                Margonda, Depok
              </span>
            </div>
            <KosMiniMap center={UBSI_POINT} points={mapPoints} />
            <p className="text-xs text-body leading-relaxed">
              Koordinat setiap kos dibandingkan langsung ke kampus UBSI Margonda atau titik kustom
              pilihanmu di halaman Rekomendasi SAW.
            </p>
          </div>

          {/* Kanan: Pertanyaan yang Sering Ditanya */}
          <div className="lg:col-span-7 text-left">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] font-bold text-crimson">
              Informasi Penting
            </p>
            <h2 className="font-display font-black text-[26px] sm:text-[30px] text-ink mt-1 mb-4">
              Pertanyaan yang Sering Ditanya
            </h2>

            <div className="border-t-2 border-ink divide-y divide-ink/30">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.q} className="bg-paper/60">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 py-4 px-3 text-left font-display font-bold text-[16px] text-ink hover:text-crimson transition-colors cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-crimson" : "text-ink"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduce ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-3 pb-4 text-[13.5px] text-body leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ─── BAGIAN 6: BANNER BAWAH KORAN "PILIHLAH DENGAN DATA, BUKAN TEBAKAN" (EXACT POSTER2.JPEG) ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 pt-6 pb-16">
        <div className="border-t-[3px] border-b-[3px] border-ink bg-paper grid grid-cols-1 lg:grid-cols-12">
          {/* Kiri: Headline & Stats */}
          <div className="lg:col-span-8 p-6 sm:p-10 text-left space-y-5">
            <h2 className="font-display font-black text-[30px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-ink">
              Pilihlah dengan Data, Bukan Tebakan
            </h2>
            <p className="text-[15px] text-body leading-relaxed max-w-2xl">
              Metode SAW menghitung skor kecocokan setiap kos secara real-time. Dapatkan hasil yang
              transparan, atur bobot prioritasmu sendiri, dan lanjutkan pemesanan langsung ke
              Mamikos.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg">
              <div className="border-t-2 border-ink pt-2">
                <div className="font-display font-black text-[28px] text-crimson leading-none">
                  {totalKos}
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted mt-1">
                  Kos Terdata
                </div>
              </div>
              <div className="border-t-2 border-ink pt-2">
                <div className="font-display font-black text-[28px] text-ink leading-none">
                  {criteriaCount}
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted mt-1">
                  Kriteria SAW
                </div>
              </div>
              <div className="border-t-2 border-ink pt-2">
                <div className="font-display font-black text-[28px] text-ink leading-none">
                  100%
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted mt-1">
                  Transparan
                </div>
              </div>
            </div>
          </div>

          {/* Kanan: Kotak Sudut Siku bergaya "SCAN DI SINI" dari poster2.jpeg -> Aksi Langsung */}
          <div className="lg:col-span-4 border-t-[2.5px] lg:border-t-0 lg:border-l-[2.5px] border-ink p-6 sm:p-8 flex flex-col items-center justify-center text-center bg-parchment/70">
            <p className="font-display font-black text-[15px] uppercase tracking-[0.12em] text-ink mb-4">
              MULAI DI SINI
            </p>

            {/* Bingkai sudut siku (bracket corners) khas poster2.jpeg */}
            <div className="relative p-5 w-full max-w-[260px]">
              <span className="absolute top-0 left-0 w-5 h-5 border-t-[3px] border-l-[3px] border-ink" aria-hidden="true" />
              <span className="absolute top-0 right-0 w-5 h-5 border-t-[3px] border-r-[3px] border-ink" aria-hidden="true" />
              <span className="absolute bottom-0 left-0 w-5 h-5 border-b-[3px] border-l-[3px] border-ink" aria-hidden="true" />
              <span className="absolute bottom-0 right-0 w-5 h-5 border-b-[3px] border-r-[3px] border-ink" aria-hidden="true" />

              <div className="space-y-2.5">
                <Link
                  href="/rekomendasi"
                  className="w-full min-h-[44px] px-4 bg-crimson hover:bg-crimson-hover text-cream border-[1.5px] border-ink font-display font-bold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Hitung Bobot SAW</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/explore"
                  className="w-full min-h-[44px] px-4 bg-paper hover:bg-surface text-ink border-[1.5px] border-ink font-semibold text-[13px] inline-flex items-center justify-center transition-colors"
                >
                  Cari Kos Sekarang
                </Link>
              </div>
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              UBSI Margonda · Depok
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
