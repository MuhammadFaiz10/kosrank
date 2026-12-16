"use client";

import Link from "next/link";

const AREA_LINKS = [
  { label: "Beji", href: "/explore?lokasi=Beji" },
  { label: "Cinere", href: "/explore?lokasi=Cinere" },
  { label: "Cimanggis", href: "/explore?lokasi=Cimanggis" },
  { label: "Limo", href: "/explore?lokasi=Limo" },
];

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-dark text-cream border-t-4 border-crimson flex flex-col mt-auto">
      {/* Pita tagline koran dari poster2.jpeg */}
      <div className="bg-crimson text-cream border-b border-ink/60 py-2.5 px-4 text-center">
        <p className="font-display font-bold text-xs sm:text-sm tracking-[0.14em] uppercase">
          Kos Sesuai Kebutuhan, Dihitung Bukan Ditebak Sejak 2026
        </p>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 pt-14 pb-8 w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-10 border-b border-cream/20 text-left">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-4"
              aria-label="PiLKos - Beranda"
            >
              <span className="w-8 h-8 bg-crimson border border-cream/50 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-cream"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z" />
                </svg>
              </span>
              <span className="font-display font-black text-[24px] tracking-[-0.02em] text-cream">
                PiL<span className="text-skycta">Kos</span>
              </span>
            </Link>
            <p className="text-[13px] text-[#CBBBA0] leading-relaxed max-w-xs">
              Website pemilihan kos terbaik untuk mahasiswa UBSI Margonda Kampus A. Perhitungan
              objektif dengan metode SPK Simple Additive Weighting (SAW).
            </p>
            <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.12em] text-skycta">
              Kelompok Apollo · 19.7E.01
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-[14px] uppercase tracking-[0.06em] text-skycta mb-3">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#CBBBA0]">
              <li>
                <Link href="/" className="hover:text-cream transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-cream transition-colors">
                  Cari Kos
                </Link>
              </li>
              <li>
                <Link href="/rekomendasi" className="hover:text-cream transition-colors">
                  Rekomendasi &amp; Bobot SAW
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-cream transition-colors">
                  Masuk Akun
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-[14px] uppercase tracking-[0.06em] text-skycta mb-3">
              Area Populer
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#CBBBA0]">
              {AREA_LINKS.map((area) => (
                <li key={area.label}>
                  <Link href={area.href} className="hover:text-cream transition-colors">
                    {area.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-[14px] uppercase tracking-[0.06em] text-skycta mb-3">
              Jelajahi
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#CBBBA0]">
              <li>
                <Link href="/explore?gender=PUTRA" className="hover:text-cream transition-colors">
                  Kos Putra
                </Link>
              </li>
              <li>
                <Link href="/explore?gender=PUTRI" className="hover:text-cream transition-colors">
                  Kos Putri
                </Link>
              </li>
              <li>
                <Link href="/explore?gender=CAMPUR" className="hover:text-cream transition-colors">
                  Kos Campur
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CBBBA0]">
          <p>
            © 2026 PiLKos · Kelompok Apollo 19.7E.01 · Pameran Digital Kreatif UBSI Margonda, Depok.
          </p>
          <button
            onClick={scrollToTop}
            className="text-xs font-mono font-semibold uppercase tracking-[0.08em] text-skycta hover:text-cream transition-colors cursor-pointer"
          >
            Kembali ke Atas ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
