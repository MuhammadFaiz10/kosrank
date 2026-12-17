import { prisma } from "@/lib/prisma";
import {
  Home,
  Sliders,
  Trophy,
  TrendingUp,
  Users,
  Plus,
  ArrowRight,
  Building,
  Target,
  ExternalLink,
  BarChart3,
  MousePointerClick,
} from "lucide-react";
import Link from "next/link";
import { TrafficChart } from "@/components/admin/TrafficChart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    totalKos,
    totalUsers,
    totalCriteria,
    totalWithBookingUrl,
    putraKos,
    putriKos,
    campurKos,
    cheapKos,
    midKos,
    premiumKos,
    avgPriceAgg,
    topKos,
    recentKos,
  ] = await Promise.all([
    prisma.kos.count(),
    prisma.user.count(),
    prisma.criteria.count(),
    prisma.kos.count({ where: { booking_url: { not: null } } }),
    prisma.kos.count({ where: { genderType: "PUTRA" } }),
    prisma.kos.count({ where: { genderType: "PUTRI" } }),
    prisma.kos.count({ where: { genderType: "CAMPUR" } }),
    prisma.kos.count({ where: { price: { lt: 1000000 } } }),
    prisma.kos.count({ where: { price: { gte: 1000000, lte: 2000000 } } }),
    prisma.kos.count({ where: { price: { gt: 2000000 } } }),
    prisma.kos.aggregate({ _avg: { price: true } }),
    prisma.kos.findMany({
      where: { ranking: { not: null } },
      orderBy: { ranking: "asc" },
      take: 5,
    }),
    prisma.kos.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        kode: true,
        name: true,
        address: true,
        price: true,
        finalScore: true,
        booking_url: true,
      },
    }),
  ]);

  const avgPrice = Math.round(avgPriceAgg._avg.price ?? 0);

  const analyticsStart = new Date();
  analyticsStart.setHours(0, 0, 0, 0);
  analyticsStart.setDate(analyticsStart.getDate() - 13);

  const [
    totalViews,
    uniqueVisitorRows,
    totalClicks,
    analyticsEvents,
    clickGroups,
  ] = await Promise.all([
    prisma.analyticsEvent.count({ where: { type: "PAGE_VIEW" } }),
    prisma.analyticsEvent.findMany({
      where: { type: "PAGE_VIEW", sessionId: { not: null } },
      distinct: ["sessionId"],
      select: { sessionId: true },
    }),
    prisma.analyticsEvent.count({ where: { type: "MAMIKOS_CLICK" } }),
    prisma.analyticsEvent.findMany({
      where: {
        createdAt: { gte: analyticsStart },
        type: { in: ["PAGE_VIEW", "MAMIKOS_CLICK"] },
      },
      select: { type: true, createdAt: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["kosId"],
      where: { type: "MAMIKOS_CLICK", kosId: { not: null } },
      _count: { kosId: true },
      orderBy: { _count: { kosId: "desc" } },
      take: 8,
    }),
  ]);

  const clickKos = await prisma.kos.findMany({
    where: {
      id: {
        in: clickGroups
          .map((group) => group.kosId)
          .filter((id): id is string => Boolean(id)),
      },
    },
    select: { id: true, name: true, slug: true },
  });

  const topMamikosClicks = clickGroups
    .map((group) => ({
      kos: clickKos.find((kos) => kos.id === group.kosId),
      count: group._count.kosId,
    }))
    .filter(
      (item): item is { kos: (typeof clickKos)[number]; count: number } =>
        Boolean(item.kos)
    );

  const dayKey = (date: Date) =>
    `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  const trafficCounts = new Map<string, { views: number; clicks: number }>();
  for (const event of analyticsEvents) {
    const key = dayKey(new Date(event.createdAt));
    const current = trafficCounts.get(key) ?? { views: 0, clicks: 0 };
    if (event.type === "PAGE_VIEW") current.views++;
    else current.clicks++;
    trafficCounts.set(key, current);
  }

  const trafficData = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (13 - index));
    const counts = trafficCounts.get(dayKey(date)) ?? { views: 0, clicks: 0 };
    return {
      label: date.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      views: counts.views,
      clicks: counts.clicks,
    };
  });

  const stats = [
    {
      label: "Total Kos Terdaftar",
      value: totalKos,
      icon: Home,
      gradient: "from-brand-100/60 via-white to-white border-brand-100",
      color: "text-brand-700 bg-brand-100 border-brand-600/20",
      hoverColor: "group-hover:border-brand-600 group-hover:shadow-brand-100/50",
    },
    {
      label: "Total Pengguna",
      value: totalUsers,
      icon: Users,
      gradient: "from-surface-tint via-white to-white border-blue-100",
      color: "text-[#3D6FED] bg-surface-tint border-blue-200",
      hoverColor: "group-hover:border-[#3D6FED] group-hover:shadow-blue-100/50",
    },
    {
      label: "Kriteria SAW Aktif",
      value: totalCriteria,
      icon: Sliders,
      gradient: "from-eco/10 via-white to-white border-emerald-100",
      color: "text-eco bg-emerald-50 border-emerald-200",
      hoverColor: "group-hover:border-eco group-hover:shadow-emerald-100/50",
    },
    {
      label: "Link Mamikos Aktif",
      value: totalWithBookingUrl,
      icon: ExternalLink,
      gradient: "from-[#FDEDF3] via-white to-white border-pink-100",
      color: "text-[#D14D8B] bg-[#FDEDF3] border-pink-200",
      hoverColor: "group-hover:border-[#D14D8B] group-hover:shadow-pink-100/50",
    },
  ];

  const getPercentage = (value: number) => {
    if (totalKos === 0) return 0;
    return Math.round((value / totalKos) * 100);
  };

  const priceTiers = [
    {
      label: "Hemat (< Rp1.000.000/bln)",
      count: cheapKos,
      barClass: "bg-emerald-500",
      dotClass: "bg-emerald-500",
    },
    {
      label: "Menengah (Rp1.000.000 - Rp2.000.000/bln)",
      count: midKos,
      barClass: "bg-sky-500",
      dotClass: "bg-sky-500",
    },
    {
      label: "Premium (> Rp2.000.000/bln)",
      count: premiumKos,
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Page Title & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-line">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900 tracking-[-0.02em]">
            Dashboard Admin
          </h1>
          <p className="text-ink-500 text-sm mt-1">
            Pantau statistik katalog kos, distribusi biaya bulanan, kelola bobot kriteria SAW, dan audit perhitungan alternatif.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-center bg-emerald-50 text-eco border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm">
          <span className="w-2 h-2 rounded-full bg-eco animate-pulse"></span>
          Sistem SPK Aktif
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon, gradient, color, hoverColor }) => (
          <div
            key={label}
            className={`group bg-gradient-to-br ${gradient} rounded-2xl border p-6 flex items-center justify-between shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300`}
          >
            <div className="space-y-1">
              <div className="font-display text-3xl font-bold text-ink-900 tracking-[-0.02em] leading-none">
                {value}
              </div>
              <div className="text-[13px] font-medium text-ink-500">{label}</div>
            </div>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 ${color} ${hoverColor}`}
            >
              <Icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Traffic & Mamikos click analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TrafficChart
          data={trafficData}
          totalViews={totalViews}
          uniqueVisitors={uniqueVisitorRows.length}
          totalClicks={totalClicks}
        />

        <div className="bg-white rounded-2xl border border-line p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <MousePointerClick className="w-5 h-5 text-emerald-600" />
            <h2 className="font-display font-semibold text-ink-900 text-[16px]">
              Klik Mamikos per Kos
            </h2>
          </div>
          <p className="text-xs text-ink-500">
            Kos yang paling sering dibuka menuju listing Mamikos.
          </p>

          {topMamikosClicks.length > 0 ? (
            <ol className="mt-4 space-y-2.5 flex-1">
              {topMamikosClicks.map(({ kos, count }, index) => (
                <li key={kos.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-surface-muted border border-line flex items-center justify-center text-[10px] font-bold text-ink-700 shrink-0">
                    {index + 1}
                  </span>
                  <Link
                    href={`/kos/${kos.slug}`}
                    className="min-w-0 flex-1 text-[12.5px] font-semibold text-ink-900 truncate hover:text-brand-700 transition-colors"
                  >
                    {kos.name}
                  </Link>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                    {count} klik
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-ink-500">
              <MousePointerClick className="w-8 h-8 opacity-30 mb-2" />
              <p className="text-xs">Belum ada klik Mamikos.</p>
            </div>
          )}

          <div className="border-t border-line pt-3 mt-4 text-[11px] text-ink-500">
            Total {totalClicks} klik dari {totalViews} kunjungan.
          </div>
        </div>
      </div>

      {/* Analytics Grid: Price Distribution & Gender Segmentation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Price Distribution Card */}
        <div className="bg-white rounded-2xl border border-line p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-700" />
                <h2 className="font-display font-semibold text-ink-900 text-[16px]">
                  Distribusi Rentang Biaya Kos
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-ink-500 bg-surface-muted border border-line px-2.5 py-1 rounded-full">
                Rata-rata: Rp {avgPrice.toLocaleString("id-ID")}/bln
              </span>
            </div>
            <p className="text-xs text-ink-500 mb-6">
              Sebaran tarif bulanan kos di katalog sebagai acuan perhitungan kriteria harga (C1).
            </p>

            <div className="space-y-5">
              {priceTiers.map((tier) => {
                const pct = getPercentage(tier.count);
                return (
                  <div key={tier.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-ink-700">
                      <span className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full inline-block ${tier.dotClass}`} />
                        {tier.label}
                      </span>
                      <span>
                        {tier.count} Kos ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${tier.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-line pt-4 mt-6 flex items-center justify-between text-xs text-ink-500">
            <span>Tautan eksternal Mamikos aktif: {totalWithBookingUrl} dari {totalKos} kos</span>
            <Link href="/admin/kos" className="font-semibold text-brand-600 hover:text-brand-700">
              Kelola Katalog Kos &rarr;
            </Link>
          </div>
        </div>

        {/* Gender Segmentation Breakdown */}
        <div className="bg-white rounded-2xl border border-line p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building className="w-5 h-5 text-brand-700" />
              <h2 className="font-display font-semibold text-ink-900 text-[16px]">
                Segmentasi Gender Kos
              </h2>
            </div>
            <p className="text-xs text-ink-500 mb-6">
              Persentase sebaran jenis kos terdaftar berdasarkan segmentasi penghuni.
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-ink-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-badge-blue inline-block"></span>
                    Kost Putra
                  </span>
                  <span>
                    {putraKos} Kos ({getPercentage(putraKos)}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#7DB4F8] to-badge-blue rounded-full"
                    style={{ width: `${getPercentage(putraKos)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-ink-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F28DB8] inline-block"></span>
                    Kost Putri
                  </span>
                  <span>
                    {putriKos} Kos ({getPercentage(putriKos)}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#F6A9C9] to-[#E86A9F] rounded-full"
                    style={{ width: `${getPercentage(putriKos)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-ink-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-600 inline-block"></span>
                    Kost Campur
                  </span>
                  <span>
                    {campurKos} Kos ({getPercentage(campurKos)}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-600 to-brand-900 rounded-full"
                    style={{ width: `${getPercentage(campurKos)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-line pt-4 mt-6 text-center">
            <span className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider">
              Total Database Kos: {totalKos} Alternatif
            </span>
          </div>
        </div>
      </div>

      {/* Rankings & Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 5 SAW Rankings */}
        <div className="bg-white rounded-2xl border border-line p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-star" />
              <h2 className="font-display font-semibold text-ink-900 text-[16px]">
                Rekomendasi Utama Metode SAW
              </h2>
            </div>
            <Link
              href="/admin/perhitungan"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
            >
              Buka Matriks Detail
            </Link>
          </div>
          <p className="text-xs text-ink-500 mb-5">
            Analisis 5 alternatif kos teratas berdasarkan kecocokan bobot kriteria SAW.
          </p>

          {topKos.length > 0 ? (
            <div className="space-y-3">
              {topKos.map((kos, i) => (
                <div
                  key={kos.id}
                  className="flex items-center gap-4 p-3 rounded-2xl border border-line hover:border-brand-600 hover:bg-brand-100/30 transition-all duration-300"
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      i === 0
                        ? "bg-star text-ink-900"
                        : i === 1
                          ? "bg-badge-blue text-white"
                          : i === 2
                            ? "bg-brand-600 text-white"
                            : "bg-surface-muted text-ink-700 border border-line"
                    }`}
                  >
                    {i + 1}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-ink-900 text-[13.5px] truncate">
                      {kos.name}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-medium text-ink-500">
                        Rp {kos.price.toLocaleString("id-ID")}/bulan
                      </span>
                      <span className="text-[9px] font-semibold uppercase px-1.5 py-0.2 bg-surface-muted text-ink-500 rounded-full border border-line">
                        {kos.genderType}
                      </span>
                    </div>
                  </div>
                  {kos.finalScore != null && (
                    <span className="text-xs font-bold text-brand-700 bg-brand-100 border border-brand-600/20 px-3 py-1 rounded-full shrink-0">
                      V = {kos.finalScore.toFixed(4)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-ink-500 text-sm">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">
                Belum ada data peringkat. Silakan jalankan perhitungan SAW.
              </p>
            </div>
          )}
        </div>

        {/* Quick Action Hub */}
        <div className="bg-white rounded-2xl border border-line p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-5 h-5 text-brand-700" />
                <h2 className="font-display font-semibold text-ink-900 text-[16px]">
                  Kontrol Cepat
                </h2>
              </div>
              <p className="text-xs text-ink-500">
                Pintasan menu untuk konfigurasi model dan data.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                href="/admin/kos/new"
                className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand-600 hover:bg-brand-100/30 transition-all group"
              >
                <div className="w-9 h-9 bg-brand-100 border border-brand-600/20 rounded-lg flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4 text-brand-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-ink-900 group-hover:text-brand-700 transition-colors">
                    Tambah Kos Baru
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">
                    Input data properti dan link Mamikos
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-ink-500 group-hover:text-brand-600 transition-colors shrink-0" />
              </Link>

              <Link
                href="/admin/kriteria"
                className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand-600 hover:bg-brand-100/30 transition-all group"
              >
                <div className="w-9 h-9 bg-brand-100 border border-brand-600/20 rounded-lg flex items-center justify-center shrink-0">
                  <Sliders className="w-4 h-4 text-brand-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-ink-900 group-hover:text-brand-700 transition-colors">
                    Kelola Kriteria
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">
                    Atur bobot pembobotan dan sub kriteria
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-ink-500 group-hover:text-brand-600 transition-colors shrink-0" />
              </Link>

              <Link
                href="/admin/perhitungan"
                className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand-600 hover:bg-brand-100/30 transition-all group"
              >
                <div className="w-9 h-9 bg-brand-100 border border-brand-600/20 rounded-lg flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4 text-brand-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-ink-900 group-hover:text-brand-700 transition-colors">
                    Kalkulator SAW
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">
                    Audit rincian matriks keputusan
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-ink-500 group-hover:text-brand-600 transition-colors shrink-0" />
              </Link>
            </div>
          </div>

          <div className="border-t border-line pt-4 mt-6">
            <Link
              href="/"
              className="text-center block text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
            >
              Buka Halaman Utama Publik &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Latest Catalog Entries Table */}
      <div className="bg-white rounded-2xl border border-line shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-line flex items-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-ink-900 text-[16px]">
              Katalog Kos Terbaru
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              Daftar kos terbaru beserta status tautan pemesanan eksternal Mamikos.
            </p>
          </div>
          <Link
            href="/admin/kos"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
          >
            Kelola Semua Kos
          </Link>
        </div>

        {recentKos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="text-[11px] font-semibold uppercase bg-surface-muted text-ink-500 border-b border-line">
                <tr>
                  <th className="px-6 py-3">Kode</th>
                  <th className="px-6 py-3">Nama Kos</th>
                  <th className="px-6 py-3">Harga / Bulan</th>
                  <th className="px-6 py-3">Skor SAW</th>
                  <th className="px-6 py-3 text-right">Link Mamikos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentKos.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-muted/60 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-ink-700">
                      {item.kode ?? "-"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-ink-900 text-[13px]">{item.name}</div>
                      <div className="text-[11px] text-ink-500">{item.address}</div>
                    </td>
                    <td className="px-6 py-4 text-ink-700 text-xs font-semibold">
                      Rp {item.price.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-ink-700 text-xs font-semibold">
                      {item.finalScore != null ? `V = ${item.finalScore.toFixed(4)}` : "-"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.booking_url ? (
                        <a
                          href={item.booking_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-eco border border-emerald-200 hover:bg-emerald-100 transition-colors"
                        >
                          Tersedia
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-muted text-ink-500 border border-line">
                          Belum Ada
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-ink-500">
            <Home className="w-8 h-8 mx-auto mb-2 opacity-35" />
            <p className="text-xs">Belum ada data kos di katalog.</p>
          </div>
        )}
      </div>
    </div>
  );
}
