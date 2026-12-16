"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, LayoutDashboard, LogOut, Search, Sparkles, User } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

const NAV_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Cari Kos", href: "/explore" },
  { label: "Rekomendasi SAW", href: "/rekomendasi" },
];

interface NavbarProps {
  totalKos?: number;
}

export function Navbar({ totalKos }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const role = (session?.user as { role?: string } | undefined)?.role;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    router.push(q ? `/explore?lokasi=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <header className="w-full z-50 sticky top-0 bg-paper border-b-2 border-ink">
      {/* Strip edisi koran atas khas poster.jpeg & poster2.jpeg */}
      <div className="bg-crimson text-cream border-b border-ink px-4 sm:px-7 py-1.5 flex items-center justify-between gap-4 text-[10px] sm:text-[11px] font-mono tracking-[0.14em] uppercase">
        <span className="truncate">
          Kelompok Apollo 19.7E.01 · UBSI Margonda Kampus A
        </span>
        <span className="hidden md:inline shrink-0 text-skycta font-semibold">
          Pilih dengan Data, Bukan Tebakan · SPK SAW
        </span>
      </div>

      <div className="h-[66px] flex items-center justify-between pl-4 sm:pl-7">
        {/* Kiri: wordmark PiLKos dengan aksen bintang orbit khas poster.jpeg */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 shrink-0 mr-4 sm:mr-7 group"
          aria-label="PiLKos - Beranda"
        >
          <span className="w-8 h-8 bg-crimson border-[1.5px] border-ink flex items-center justify-center shadow-[2px_2px_0px_#1A1512]">
            <svg
              className="w-5 h-5 text-cream"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="font-display font-black text-[24px] tracking-[-0.03em] text-ink leading-none">
            PiL<span className="text-crimson">Kos</span>
          </span>
        </Link>

        {/* Tengah: search bar kertas koran */}
        <form
          onSubmit={submitSearch}
          className="hidden md:flex flex-1 max-w-2xl mx-2 items-center bg-parchment border-[1.5px] border-ink h-10 pl-3.5 pr-1"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kos, area Depok, atau kampus..."
            aria-label="Cari kos"
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="bg-crimson hover:bg-crimson-hover text-cream h-8 px-3 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </form>

        {/* Kanan: link cepat + akun + tombol menu */}
        <div className="flex items-center h-full shrink-0">
          <Link
            href="/rekomendasi"
            className={`hidden lg:inline-flex items-center h-full px-4 text-[13px] font-semibold border-l border-hairline transition-colors ${
              isActive("/rekomendasi")
                ? "bg-crimson text-cream"
                : "text-ink hover:bg-surface"
            }`}
          >
            Hitung SAW
          </Link>

          {!session ? (
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center gap-2 h-full px-5 border-l border-hairline text-[13px] font-semibold text-ink hover:bg-surface transition-colors"
            >
              <User className="w-4 h-4 text-crimson" aria-hidden="true" />
              <span>Masuk / Daftar</span>
            </Link>
          ) : (
            <div className="relative h-full border-l border-hairline">
              <button
                onClick={() => setDropOpen(!dropOpen)}
                aria-label="Menu akun"
                aria-expanded={dropOpen}
                className="inline-flex items-center gap-1.5 h-full px-5 text-[13px] font-semibold text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-crimson" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {session.user?.name?.split(" ")[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-ink/70" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {dropOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setDropOpen(false)} />
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: 6 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-paper border-2 border-ink shadow-[4px_4px_0px_#1A1512] py-2 z-40 text-ink"
                    >
                      <div className="px-4 py-2 border-b border-ink/30 mb-1.5">
                        <p className="text-[13px] font-bold truncate">{session.user?.name}</p>
                        <p className="text-[10px] font-mono text-crimson font-semibold uppercase mt-0.5 tracking-[0.1em]">
                          {role === "ADMIN" ? "Admin" : "Pencari Kos"}
                        </p>
                      </div>

                      <div className="px-1.5 space-y-0.5">
                        {role === "ADMIN" ? (
                          <Link
                            href="/admin"
                            onClick={() => setDropOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-[13px] font-medium hover:bg-surface hover:text-crimson transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-ink/70" aria-hidden="true" />
                            <span>Panel Admin</span>
                          </Link>
                        ) : (
                          <Link
                            href="/rekomendasi"
                            onClick={() => setDropOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-[13px] font-medium hover:bg-surface hover:text-crimson transition-colors"
                          >
                            <Sparkles className="w-4 h-4 text-ink/70" aria-hidden="true" />
                            <span>Rekomendasi SAW</span>
                          </Link>
                        )}

                        <Link
                          href="/profile"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-[13px] font-medium hover:bg-surface hover:text-crimson transition-colors"
                        >
                          <User className="w-4 h-4 text-ink/70" aria-hidden="true" />
                          <span>Profil Saya</span>
                        </Link>

                        <div className="h-px bg-ink/20 my-1.5" />

                        <button
                          onClick={() => {
                            setDropOpen(false);
                            signOut({ callbackUrl: "/" });
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-[13px] font-semibold text-crimson hover:bg-crimson/10 transition-colors text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
                          <span>Keluar</span>
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            className="inline-flex items-center gap-3 px-5 sm:px-7 h-full border-l-2 border-ink bg-parchment hover:bg-ink hover:text-cream text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l14 14M20 6L6 20" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h16M4 15h16" />
              )}
            </svg>
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </div>

      {/* Drawer navigasi edisi broadsheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t-2 border-ink bg-paper"
          >
            <form
              onSubmit={submitSearch}
              className="md:hidden flex items-center gap-2 bg-parchment border-[1.5px] border-ink h-10 pl-3 pr-1 m-4"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kos, area, atau kampus..."
                aria-label="Cari kos"
                className="w-full bg-transparent text-[13px] text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Cari"
                className="bg-crimson text-cream h-8 px-3 cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>

            <div className="max-w-[1280px] mx-auto px-6 py-8 grid md:grid-cols-12 gap-8">
              <nav
                className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 font-display font-bold text-[18px] text-ink"
                aria-label="Navigasi utama"
              >
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`py-2 border-b border-ink/20 hover:text-crimson transition-colors ${
                      isActive(link.href) ? "text-crimson border-crimson" : ""
                    }`}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="md:col-span-5 md:border-l-2 md:border-ink md:pl-8 space-y-2 text-sm text-body">
                <p className="font-display font-bold text-ink text-base">
                  {totalKos ?? "233"} pilihan kos di sekitar UBSI Margonda Kampus A
                </p>
                <p className="text-xs text-muted">
                  Dihitung objektif memakai metode SAW (Simple Additive Weighting).
                </p>
                <div className="pt-1 flex flex-wrap gap-3 text-xs font-semibold">
                  <Link
                    href="/rekomendasi"
                    className="text-crimson hover:underline"
                    onClick={() => setOpen(false)}
                  >
                    Buka Kalkulator Bobot SAW
                  </Link>
                  {!session ? (
                    <Link
                      href="/auth/login"
                      className="text-ink hover:text-crimson"
                      onClick={() => setOpen(false)}
                    >
                      Masuk / Daftar
                    </Link>
                  ) : (
                    <button
                      onClick={() => {
                        setOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                      className="text-crimson hover:underline cursor-pointer"
                    >
                      Keluar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
