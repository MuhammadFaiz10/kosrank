"use client";

import { useState } from "react";
import {
  BarChart3,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Database,
  Percent,
  Trophy,
} from "lucide-react";

interface SawCriterion {
  code: string;
  name: string;
  weight: number;
  attribute: "COST" | "BENEFIT";
}

interface SawRow {
  id: string;
  name: string;
  ranking: number;
  score: number;
  rawScores: Record<string, number>;
  normalizedScores: Record<string, number>;
  weightedScores: Record<string, number>;
}

interface SawCalculationStepsProps {
  criteria: SawCriterion[];
  rows: SawRow[];
}

const ITEMS_PER_PAGE = 10;

export function SawCalculationSteps({
  criteria,
  rows,
}: SawCalculationStepsProps) {
  const [openStep, setOpenStep] = useState<number | null>(4);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(rows.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const paginated = rows.slice(start, start + ITEMS_PER_PAGE);

  const pagination = () => {
    if (rows.length <= ITEMS_PER_PAGE) return null;
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-hairline bg-surface/60 text-[11px] text-body">
        <span>
          Menampilkan {start + 1}–{Math.min(start + ITEMS_PER_PAGE, rows.length)} dari{" "}
          {rows.length} kos
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={safePage === 1}
            aria-label="Halaman sebelumnya"
            className="min-h-9 min-w-9 border border-hairline bg-white hover:border-ink disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="font-mono px-1">
            {safePage}/{totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={safePage === totalPages}
            aria-label="Halaman berikutnya"
            className="min-h-9 min-w-9 border border-hairline bg-white hover:border-ink disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  const tableHead = (columns: string[], first: string) => (
    <thead>
      <tr className="bg-surface border-b border-hairline text-[10px] uppercase tracking-[0.06em] text-body">
        <th className="py-3 px-4 font-semibold text-left">{first}</th>
        {columns.map((column) => (
          <th key={column} className="py-3 px-3 font-semibold text-right">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );

  const steps = [
    {
      title: "1. Bobot Preferensi (W)",
      description: "Bobot prioritas tiap kriteria yang sedang aktif.",
      icon: BarChart3,
      render: () => (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-4">
          {criteria.map((criterion) => (
            <div
              key={criterion.code}
              className="bg-paper border border-hairline p-3 text-center"
            >
              <div className="font-mono text-[10px] font-bold text-crimson">
                {criterion.code}
              </div>
              <div className="font-display font-semibold text-[12px] text-ink mt-0.5 truncate">
                {criterion.name}
              </div>
              <div className="font-mono text-lg font-bold text-ink mt-1">
                {criterion.weight.toFixed(2)}
              </div>
              <div className="text-[9px] uppercase tracking-wide text-muted mt-1">
                {criterion.attribute}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "2. Matriks Keputusan (X)",
      description: "Skor mentah setiap kos pada masing-masing kriteria.",
      icon: Database,
      render: () => (
        <div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-[12px] text-left border-collapse min-w-[640px]">
              {tableHead(
                criteria.map((criterion) => criterion.code),
                "Nama Kos"
              )}
              <tbody className="divide-y divide-hairline">
                {paginated.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/60">
                    <td className="py-2.5 px-4 font-medium text-ink">
                      {row.name}
                    </td>
                    {criteria.map((criterion) => (
                      <td
                        key={criterion.code}
                        className="py-2.5 px-3 text-right font-mono text-ink"
                      >
                        {row.rawScores[criterion.code] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination()}
        </div>
      ),
    },
    {
      title: "3. Matriks Ternormalisasi (R)",
      description: "Hasil normalisasi COST (min/x) dan BENEFIT (x/max).",
      icon: Percent,
      render: () => (
        <div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-[12px] text-left border-collapse min-w-[640px]">
              {tableHead(
                criteria.map((criterion) => criterion.code),
                "Nama Kos"
              )}
              <tbody className="divide-y divide-hairline">
                {paginated.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/60">
                    <td className="py-2.5 px-4 font-medium text-ink">
                      {row.name}
                    </td>
                    {criteria.map((criterion) => (
                      <td
                        key={criterion.code}
                        className="py-2.5 px-3 text-right font-mono text-skytext"
                      >
                        {(row.normalizedScores[criterion.code] ?? 0).toFixed(4)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination()}
        </div>
      ),
    },
    {
      title: "4. Perhitungan Preferensi (V)",
      description: "Penjumlahan kontribusi terbobot w × r untuk setiap kos.",
      icon: Calculator,
      render: () => (
        <div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-[12px] text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-surface border-b border-hairline text-[10px] uppercase tracking-[0.06em] text-body">
                  <th className="py-3 px-4 font-semibold text-left">Nama Kos</th>
                  <th className="py-3 px-4 font-semibold text-left">
                    Formula Terbobot (W × R)
                  </th>
                  <th className="py-3 px-3 font-semibold text-right">Hasil (V)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {paginated.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/60">
                    <td className="py-2.5 px-4 font-medium text-ink">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[10px] text-body">
                      {criteria
                        .map(
                          (criterion) =>
                            `(${criterion.weight.toFixed(2)} × ${(row.normalizedScores[criterion.code] ?? 0).toFixed(4)})`
                        )
                        .join(" + ")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-crimson">
                      {row.score.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination()}
        </div>
      ),
    },
    {
      title: "5. Hasil Akhir Perankingan",
      description: "Urutan kos berdasarkan nilai preferensi tertinggi.",
      icon: Trophy,
      render: () => (
        <div>
          <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
            <table className="w-full text-[12px] text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="bg-surface border-b border-hairline text-[10px] uppercase tracking-[0.06em] text-body">
                  <th className="py-3 px-4 font-semibold text-center w-16">Rank</th>
                  <th className="py-3 px-4 font-semibold text-left">Nama Kos</th>
                  <th className="py-3 px-3 font-semibold text-right">Skor (V)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {paginated.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/60">
                    <td className="py-2.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-bold ${
                          row.ranking === 1
                            ? "bg-crimson text-cream"
                            : row.ranking === 2
                              ? "bg-ink text-cream"
                              : row.ranking === 3
                                ? "bg-skycta text-ink"
                                : "bg-surface border border-hairline text-ink"
                        }`}
                      >
                        {row.ranking}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-ink">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-crimson">
                      {row.score.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination()}
        </div>
      ),
    },
  ];

  return (
    <section
      id="perhitungan-saw-lengkap"
      aria-labelledby="saw-steps-heading"
      className="mt-12 pt-10 border-t border-hairline space-y-5 scroll-mt-24"
    >
      <div>
        <p className="text-xs uppercase tracking-[0.12em] text-muted font-medium">
          Perhitungan SAW
        </p>
        <h2
          id="saw-steps-heading"
          className="font-display font-medium text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-ink mt-1.5"
        >
          Lima Tahap Perhitungan
        </h2>
        <p className="text-[13.5px] text-body mt-1.5 max-w-3xl leading-relaxed">
          Tampilan yang sama dengan halaman perhitungan di dashboard admin, dihitung
          ulang mengikuti bobot yang sedang aktif di halaman ini.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="bg-paper border border-hairline p-8 text-center text-xs text-body">
          Belum ada data perhitungan SAW untuk ditampilkan.
        </div>
      ) : (
        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const open = openStep === index;
            return (
              <div key={step.title} className="bg-white border border-hairline">
                <button
                  type="button"
                  onClick={() => {
                    setOpenStep(open ? null : index);
                    setPage(1);
                  }}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-surface/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 bg-ink text-cream flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-[13.5px] text-ink">
                        {step.title}
                      </h3>
                      <p className="text-[11px] text-muted mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-ink shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink shrink-0" aria-hidden="true" />
                  )}
                </button>
                {open && (
                  <div className="border-t border-hairline">{step.render()}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
