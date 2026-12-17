"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface Criterion {
  code: string;
  name: string;
  weight: number;
  attribute: "COST" | "BENEFIT";
}

interface SubCriterion {
  id: string;
  name: string;
  value: string;
  score: number;
}

interface PublicCriteriaRubricProps {
  criteria: Criterion[];
  subCriteria: Record<string, SubCriterion[]>;
}

export function PublicCriteriaRubric({
  criteria,
  subCriteria,
}: PublicCriteriaRubricProps) {
  const [openCode, setOpenCode] = useState<string | null>(
    criteria[0]?.code ?? null
  );

  return (
    <section
      id="sub-kriteria-saw"
      aria-labelledby="sub-kriteria-heading"
      className="mt-12 pt-10 border-t border-hairline space-y-5 scroll-mt-24"
    >
      <div>
        <p className="text-xs uppercase tracking-[0.12em] text-muted font-medium">
          Rubrik Penilaian
        </p>
        <h2
          id="sub-kriteria-heading"
          className="font-display font-medium text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-ink mt-1.5"
        >
          Kriteria &amp; Sub Kriteria
        </h2>
        <p className="text-[13.5px] text-body mt-1.5 max-w-3xl leading-relaxed">
          Data kriteria, bobot, dan sub-kriteria yang dikelola admin. Sub-kriteria
          menjadi acuan pemberian skor pada matriks keputusan.
        </p>
      </div>

      {criteria.length === 0 ? (
        <div className="bg-paper border border-hairline p-8 text-center text-xs text-body">
          Belum ada kriteria yang dikelola admin.
        </div>
      ) : (
        <div className="space-y-2.5">
          {criteria.map((criterion) => {
            const subs = subCriteria[criterion.code] ?? [];
            const isOpen = openCode === criterion.code;
            return (
              <div
                key={criterion.code}
                className="bg-white border border-hairline"
              >
                <button
                  type="button"
                  onClick={() => setOpenCode(isOpen ? null : criterion.code)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-surface/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-[11px] font-bold px-2 py-1 bg-ink text-cream shrink-0">
                      {criterion.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-[14px] text-ink truncate">
                        {criterion.name}
                      </h3>
                      <p className="text-[11px] text-muted mt-0.5">
                        Bobot aktif {criterion.weight.toFixed(2)} ·{" "}
                        {criterion.attribute} · {subs.length} sub-kriteria
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <BookOpen
                      className="w-4 h-4 text-muted hidden sm:block"
                      aria-hidden="true"
                    />
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-ink" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-ink" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-hairline overflow-x-auto">
                    {subs.length === 0 ? (
                      <p className="px-4 py-5 text-xs text-muted">
                        Belum ada sub-kriteria untuk kriteria ini.
                      </p>
                    ) : (
                      <table className="w-full text-[12px] text-left border-collapse min-w-[520px]">
                        <thead>
                          <tr className="bg-surface border-b border-hairline text-[10px] uppercase tracking-[0.06em] text-body">
                            <th className="py-2.5 px-4 font-semibold">
                              Keterangan / Kategori
                            </th>
                            <th className="py-2.5 px-4 font-semibold">
                              Nilai / Range
                            </th>
                            <th className="py-2.5 px-4 font-semibold text-right">
                              Skor
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                          {subs.map((sub) => (
                            <tr key={sub.id} className="hover:bg-surface/60">
                              <td className="py-2.5 px-4 text-ink">{sub.name}</td>
                              <td className="py-2.5 px-4 font-mono text-body">
                                {sub.value}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono font-bold text-crimson">
                                {sub.score}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
