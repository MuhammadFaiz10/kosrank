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
    <footer className="w-full bg-dark text-white flex flex-col mt-auto">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 pt-16 pb-8 w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-white/15 text-left">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 mb-4"
              aria-label="PilKos - Beranda"
            >
              <svg
                className="w-5 h-5 text-white"
                viewBox="0 0 20 20"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="2" y="9" width="3.5" height="9" />
                <rect x="7.5" y="5.5" width="3.5" height="12.5" />
                <rect x="13" y="2" width="3.5" height="16" />
              </svg>
              <span className="font-display font-bold text-[21px] tracking-tight uppercase">
                PilKos
              </span>
            </Link>
            <p className="text-[13px] text-neutral-400 leading-relaxed max-w-xs">
              Cari, bandingkan, dan hitung rekomendasi biaya kos di sekitar UBSI Margonda. Urutan rekomendasi dihitung
              otomatis dari harga, fasilitas, jarak kampus, dan rating.
            </p>
          </div>

          <div>
            <h4 className="font-display font-semibold text-[13px] mb-3">Navigasi</h4>
            <ul className="space-y-3 text-[13px] text-neutral-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  Cari Kos
                </Link>
              </li>
              <li>
                <Link href="/rekomendasi" className="hover:text-white transition-colors">
                  Rekomendasi Untukmu
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-white transition-colors">
                  Masuk Akun
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-[13px] mb-3">Area Populer</h4>
            <ul className="space-y-3 text-[13px] text-neutral-400">
              {AREA_LINKS.map((area) => (
                <li key={area.label}>
                  <Link href={area.href} className="hover:text-white transition-colors">
                    {area.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-[13px] mb-3">Jelajahi</h4>
            <ul className="space-y-3 text-[13px] text-neutral-400">
              <li>
                <Link href="/explore?gender=PUTRA" className="hover:text-white transition-colors">
                  Kos Putra
                </Link>
              </li>
              <li>
                <Link href="/explore?gender=PUTRI" className="hover:text-white transition-colors">
                  Kos Putri
                </Link>
              </li>
              <li>
                <Link href="/explore?gender=CAMPUR" className="hover:text-white transition-colors">
                  Kos Campur
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© 2026 PilKos. Platform pencari kos mahasiswa sekitar UBSI Margonda, Depok, Jawa Barat.</p>
          <button
            onClick={scrollToTop}
            className="text-xs font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            Kembali ke Atas ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
