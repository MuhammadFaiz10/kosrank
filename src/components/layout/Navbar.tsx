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
  { label: "Rekomendasi Untukmu", href: "/rekomendasi" },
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
    <header className="w-full z-50 sticky top-0 bg-white border-b border-hairline">
      <div className="h-[68px] flex items-center justify-between pl-4 sm:pl-7">
        {/* Kiri: logo 3 batang + wordmark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 shrink-0 mr-4 sm:mr-7"
          aria-label="PilKos - Beranda"
        >
          <svg
            className="w-5 h-5 text-ink"
            viewBox="0 0 20 20"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect x="2" y="9" width="3.5" height="9" />
            <rect x="7.5" y="5.5" width="3.5" height="12.5" />
            <rect x="13" y="2" width="3.5" height="16" />
          </svg>
          <span className="font-display font-bold text-[21px] tracking-tight uppercase text-ink">
            PilKos
          </span>
        </Link>

        {/* Tengah: search bar lebar */}
        <form onSubmit={submitSearch} className="hidden md:flex flex-1 max-w-4xl mx-2 items-center bg-surface h-10 px-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kos, area, atau kampus..."
            aria-label="Cari kos"
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-muted"
          />
          <button type="submit" aria-label="Cari" className="text-ink/70 hover:text-ink ml-2 cursor-pointer">
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        {/* Kanan: akun + tombol menu */}
        <div className="flex items-center h-full shrink-0">
          {!session ? (
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center gap-2 h-full px-5 text-[13px] font-medium text-ink hover:bg-surface transition-colors"
            >
              <User className="w-4 h-4 text-ink/80" aria-hidden="true" />
              <span>Masuk / Daftar</span>
            </Link>
          ) : (
            <div className="relative h-full">
              <button
                onClick={() => setDropOpen(!dropOpen)}
                aria-label="Menu akun"
                aria-expanded={dropOpen}
                className="inline-flex items-center gap-1.5 h-full px-5 text-[13px] font-medium text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-ink/80" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[120px] truncate">{session.user?.name?.split(" ")[0]}</span>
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
                      className="absolute right-0 top-full mt-2 w-56 bg-white border border-hairline py-2 z-40 text-ink"
                    >
                      <div className="px-4 py-2 border-b border-hairline mb-1.5">
                        <p className="text-[13px] font-semibold truncate">{session.user?.name}</p>
                        <p className="text-[10px] text-muted font-medium uppercase mt-0.5 tracking-[0.08em]">
                          {role === "ADMIN" ? "Admin" : "Pencari Kos"}
                        </p>
                      </div>

                      <div className="px-1.5 space-y-0.5">
                        {role === "ADMIN" ? (
                          <Link
                            href="/admin"
                            onClick={() => setDropOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-surface hover:text-skytext transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-ink/70" aria-hidden="true" />
                            <span>Panel Admin</span>
                          </Link>
                        ) : (
                          <Link
                            href="/rekomendasi"
                            onClick={() => setDropOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-surface hover:text-skytext transition-colors"
                          >
                            <Sparkles className="w-4 h-4 text-ink/70" aria-hidden="true" />
                            <span>Rekomendasi Untukmu</span>
                          </Link>
                        )}

                        <Link
                          href="/profile"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-surface hover:text-skytext transition-colors"
                        >
                          <User className="w-4 h-4 text-ink/70" aria-hidden="true" />
                          <span>Profil Saya</span>
                        </Link>

                        <div className="h-px bg-hairline my-1.5" />

                        <button
                          onClick={() => {
                            setDropOpen(false);
                            signOut({ callbackUrl: "/" });
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-red-700 hover:bg-red-50 transition-colors text-left cursor-pointer"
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
            className="inline-flex items-center gap-3 px-5 sm:px-7 h-full border-l border-hairline text-[13px] font-medium text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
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

      {/* Drawer navigasi full-width */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-hairline bg-white"
          >
            <form onSubmit={submitSearch} className="md:hidden flex items-center gap-2 bg-surface h-10 px-4 m-4">
              <Search className="w-4 h-4 text-ink/70 shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kos, area, atau kampus..."
                aria-label="Cari kos"
                className="w-full bg-transparent text-[13px] text-ink placeholder:text-muted"
              />
              <button
                type="submit"
                aria-label="Cari"
                className="text-ink/70 hover:text-ink cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="max-w-[1280px] mx-auto px-6 py-8 grid md:grid-cols-12 gap-8">
              <nav className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 text-[15px] font-medium text-ink" aria-label="Navigasi utama">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`hover:text-skytext transition-colors ${isActive(link.href) ? "text-skytext" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="md:col-span-5 md:border-l md:border-hairline md:pl-8 space-y-1.5 text-sm text-body">
                <p className="text-ink font-medium">
                  {totalKos ?? "…"} pilihan kos di sekitar kampus UBSI Margonda, Depok
                </p>
                <p>
                  <Link href="/rekomendasi" className="hover:text-ink" onClick={() => setOpen(false)}>
                    Rekomendasi Untukmu
                  </Link>
                </p>
                {!session ? (
                  <p>
                    <Link href="/auth/login" className="hover:text-ink" onClick={() => setOpen(false)}>
                      Masuk / Daftar
                    </Link>
                  </p>
                ) : (
                  <p>
                    <button
                      onClick={() => {
                        setOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                      className="text-red-700 hover:text-ink cursor-pointer"
                    >
                      Keluar
                    </button>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
