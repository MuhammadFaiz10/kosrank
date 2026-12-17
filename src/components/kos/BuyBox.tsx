"use client";

import { useState } from "react";
import { Shield, CheckCircle, AlertTriangle, ExternalLink, Calculator } from "lucide-react";
import { isValidExternalBookingUrl } from "@/lib/mamikos";

interface BuyBoxProps {
  kosId: string;
  kosName: string;
  price: number;
  isActive: boolean;
  booking_url?: string | null;
}

const DURATION_OPTIONS = [
  { months: 1, label: "1 Bulan" },
  { months: 3, label: "3 Bulan" },
  { months: 6, label: "6 Bulan" },
  { months: 12, label: "12 Bulan (1 Tahun)" },
];

export function BuyBox({ kosId, kosName, price, isActive, booking_url }: BuyBoxProps) {
  const [duration, setDuration] = useState(1);
  const hasValidLink = isValidExternalBookingUrl(booking_url);
  const estimatedTotal = price * duration;

  return (
    <div className="bg-paper poster-frame-sm p-5 text-left relative overflow-hidden">
      {/* Harga bulanan */}
      <div className="flex items-baseline gap-0.5 text-ink mb-1">
        <span className="text-[13px] font-normal align-super">Rp</span>
        <span className="font-display text-[26px] font-bold leading-none tracking-[-0.02em]">
          {price.toLocaleString("id-ID")}
        </span>
        <span className="text-[12px] text-body font-normal ml-0.5">/bulan</span>
      </div>

      {/* Estimasi biaya kos berdasarkan durasi */}
      <div className="mt-4 bg-surface border border-hairline p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
          <Calculator className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
          <span>Simulasi Estimasi Biaya</span>
        </div>

        <div className="space-y-1">
          <label htmlFor="estimasi-durasi" className="block text-[11px] text-body">
            Pilih durasi sewa
          </label>
          <select
            id="estimasi-durasi"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value, 10))}
            className="w-full border-[1.5px] border-ink bg-paper px-2.5 py-1.5 text-[12.5px] text-ink focus:border-crimson cursor-pointer"
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.months} value={opt.months}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-baseline justify-between pt-2 border-t border-hairline">
          <span className="text-[11px] text-body">Estimasi {duration} bulan</span>
          <span className="font-display text-[16px] font-bold text-ink tracking-[-0.01em]">
            Rp {estimatedTotal.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* Indikator status ketersediaan */}
      {isActive ? (
        <div className="mt-3.5 bg-surface border border-hairline p-2.5 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-ink shrink-0" aria-hidden="true" />
          <div className="text-[12px]">
            <span className="font-semibold text-ink">Status Katalog: </span>
            <span className="text-body">
              {hasValidLink ? "Aktif · Link Mamikos tersedia" : "Aktif"}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-3.5 bg-surface border border-hairline p-2.5 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-body shrink-0" aria-hidden="true" />
          <div className="text-[12px]">
            <span className="font-semibold text-body">Kos sedang tidak aktif di katalog.</span>
          </div>
        </div>
      )}

      {/* CTA Redirect ke Mamikos */}
      <div className="mt-4 space-y-2">
        {isActive && hasValidLink ? (
          <>
            <a
              href={`/api/outbound/mamikos?kosId=${encodeURIComponent(kosId)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Pesan ${kosName} di Mamikos (buka tab baru)`}
              className="w-full bg-crimson hover:bg-crimson-hover text-cream border-[1.5px] border-ink text-[13px] font-bold min-h-11 px-4 flex items-center justify-center gap-2 transition-colors"
            >
              <span>Pesan Kos di Mamikos</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <p className="text-[11px] text-body leading-relaxed">
              Pemesanan dilanjutkan langsung ke halaman listing Mamikos di tab baru.
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full bg-surface text-muted border border-hairline text-[13px] font-semibold min-h-11 px-4 flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <span>Link Tidak Tersedia</span>
            </button>
            <p className="text-[11px] text-muted leading-relaxed">
              Tautan pemesanan eksternal untuk kos ini belum tersedia.
            </p>
          </>
        )}
      </div>

      {/* Trust Signal */}
      <div className="mt-5 pt-3.5 border-t border-hairline flex items-start gap-2.5 text-[11px] text-body leading-relaxed">
        <Shield className="w-4 h-4 text-ink flex-shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong className="text-ink">Kenapa bisa dipercaya.</strong> Harga, fasilitas, dan jarak kampus
          dihitung langsung dari data katalog, bukan tebakan.
        </span>
      </div>
    </div>
  );
}
