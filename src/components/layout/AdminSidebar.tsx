"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  Settings,
  MapPin,
  LogOut,
  Sliders,
  Users,
  Calculator,
  Trophy,
  List,
  CalendarCheck,
  MessageSquare,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/kos", label: "Semua Kos", icon: Home },
  { href: "/admin/bookings", label: "Booking", icon: CalendarCheck },
  { href: "/admin/chats", label: "Pesan", icon: MessageSquare },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/kriteria", label: "Kriteria SAW", icon: Sliders },
  { href: "/admin/sub-kriteria", label: "Sub Kriteria SAW", icon: List },
  { href: "/admin/perhitungan", label: "Perhitungan SAW", icon: Calculator },
  { href: "/admin/hasil-akhir", label: "Hasil Akhir", icon: Trophy },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navContent = (
    <>
      <div className="px-5 py-4 border-b border-hairline flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 font-display font-bold text-lg tracking-tight text-ink"
          >
            <div className="w-7 h-7 bg-ink flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </div>
            <span>
              Kos<span className="text-sky-700">Rank</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu admin"
            className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center text-ink hover:bg-surface cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex">
          <span className="text-[10px] uppercase font-semibold tracking-wider bg-surface text-ink px-2 py-0.5 border border-hairline">
            Admin Panel
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Menu admin">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/admin" && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 px-3 min-h-11 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-ink text-white"
                  : "text-body hover:text-ink hover:bg-surface"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-5 border-t border-hairline pt-4 space-y-1">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-3 min-h-11 text-sm font-medium text-body hover:text-ink hover:bg-surface transition-colors"
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>Lihat Website</span>
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 min-h-11 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Header navigasi mobile */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-hairline shrink-0 print:hidden">
        <Link
          href="/admin"
          className="flex items-center gap-2 font-display font-bold text-base tracking-tight text-ink"
        >
          <div className="w-6 h-6 bg-ink flex items-center justify-center">
            <MapPin className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <span>KosRank Admin</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu admin"
          aria-expanded={mobileOpen}
          className="inline-flex items-center gap-2 min-h-11 px-3 border border-hairline bg-white hover:bg-surface text-xs font-semibold text-ink cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full bg-white border-r border-hairline flex flex-col overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      {/* Sidebar desktop */}
      <aside className="hidden lg:flex w-60 flex-shrink-0 h-screen bg-white border-r border-hairline flex-col overflow-y-auto print:hidden">
        {navContent}
      </aside>
    </>
  );
}
