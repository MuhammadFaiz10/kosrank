import { BarChart3, Eye, MousePointerClick, Users } from "lucide-react";

export interface TrafficDay {
  label: string;
  views: number;
  clicks: number;
}

interface TrafficChartProps {
  data: TrafficDay[];
  totalViews: number;
  uniqueVisitors: number;
  totalClicks: number;
}

export function TrafficChart({
  data,
  totalViews,
  uniqueVisitors,
  totalClicks,
}: TrafficChartProps) {
  const max = Math.max(1, ...data.flatMap((day) => [day.views, day.clicks]));
  const clickRate =
    totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : "0.0";

  const stats = [
    { label: "Total Kunjungan", value: totalViews, icon: Eye },
    { label: "Pengunjung Unik", value: uniqueVisitors, icon: Users },
    { label: "Klik Mamikos", value: totalClicks, icon: MousePointerClick },
    { label: "Rasio Klik", value: `${clickRate}%`, icon: BarChart3 },
  ];

  return (
    <div className="bg-white rounded-2xl border border-line p-6 shadow-sm lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-700" />
          <h2 className="font-display font-semibold text-ink-900 text-[16px]">
            Grafik Pengunjung &amp; Klik Mamikos
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-ink-500 bg-surface-muted border border-line px-2.5 py-1 rounded-full">
          14 hari terakhir
        </span>
      </div>
      <p className="text-xs text-ink-500 mb-5">
        Jumlah halaman yang dibuka dan klik tombol Pesan Kos di Mamikos.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-surface-muted/50 border border-line rounded-xl p-3"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-500">
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {label}
            </div>
            <div className="font-display text-xl font-bold text-ink-900 mt-1">
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="flex items-end gap-1.5 h-[180px] min-w-[560px] pb-1">
          {data.map((day) => (
            <div
              key={day.label}
              className="flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1"
            >
              <div className="flex items-end gap-0.5 h-[140px]">
                <div
                  className="w-2.5 bg-brand-600 rounded-t-sm"
                  style={{ height: `${Math.max(2, (day.views / max) * 140)}px` }}
                  title={`${day.label}: ${day.views} kunjungan`}
                />
                <div
                  className="w-2.5 bg-emerald-500 rounded-t-sm"
                  style={{ height: `${Math.max(2, (day.clicks / max) * 140)}px` }}
                  title={`${day.label}: ${day.clicks} klik Mamikos`}
                />
              </div>
              <span className="text-[8px] text-ink-500 whitespace-nowrap">
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 pt-4 mt-4 border-t border-line text-[11px] text-ink-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-brand-600 inline-block rounded-sm" />
          Kunjungan halaman
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-emerald-500 inline-block rounded-sm" />
          Klik Mamikos
        </span>
      </div>

      {totalViews === 0 && (
        <p className="text-xs text-ink-500 mt-3">
          Belum ada data kunjungan. Data akan muncul setelah ada pengunjung.
        </p>
      )}
    </div>
  );
}
