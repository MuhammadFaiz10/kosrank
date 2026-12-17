"use client";

import { Plus, ShieldAlert, Trash2, Users } from "lucide-react";
import { createCriteria, deleteCriteria } from "@/features/saw/actions";
import { CriteriaAccordion } from "@/app/admin/kriteria/CriteriaAccordion";

export interface CriteriaItem {
  id: string;
  code: string;
  name: string;
  weight: number;
  attribute: string;
  subCriteria: Array<{
    id: string;
    name: string;
    value: string;
    score: number;
  }>;
}

export function CriteriaManager({ criteria }: { criteria: CriteriaItem[] }) {
  const totalWeight = criteria.reduce(
    (sum, criterion) => sum + criterion.weight,
    0
  );
  const weightValid = Math.abs(totalWeight - 1) < 1e-9;

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus kriteria "${name}" beserta sub-kriterianya?`)) return;
    await deleteCriteria(id);
  };

  const inputClass =
    "w-full h-9 border border-hairline bg-white px-3 text-[12.5px] text-ink focus:border-ink focus:outline-none";

  return (
    <section
      id="kelola-kriteria-pengguna"
      aria-labelledby="kelola-kriteria-heading"
      className="mt-12 pt-10 border-t-2 border-crimson space-y-5 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-crimson">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            Mode Pengguna
          </p>
          <h2
            id="kelola-kriteria-heading"
            className="font-display font-medium text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-ink mt-1.5"
          >
            Kelola Kriteria &amp; Sub Kriteria
          </h2>
          <p className="text-[13px] text-body mt-1.5 max-w-2xl leading-relaxed">
            Panel ini tampil untuk semua pengguna yang sudah masuk. Perubahan
            memengaruhi perhitungan dan peringkat SAW untuk seluruh pengunjung.
          </p>
        </div>
        <span
          className={`self-start sm:self-auto text-[11px] font-bold px-2.5 py-1 border ${
            weightValid
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          Total bobot: {totalWeight.toFixed(2)}
        </span>
      </div>

      <div className="flex items-start gap-2 border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11.5px] text-amber-800">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Data kriteria bersifat global. Menghapus atau mengubah bobot akan
          mengubah hasil SAW yang dilihat semua pengguna.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-hairline overflow-hidden">
          <div className="px-4 py-3 border-b border-hairline bg-surface">
            <h3 className="font-display font-semibold text-[13px] text-ink">
              Daftar Kriteria
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] text-left border-collapse min-w-[420px]">
              <thead>
                <tr className="bg-surface/60 border-b border-hairline text-[10px] uppercase tracking-[0.06em] text-body">
                  <th className="py-2.5 px-4 font-semibold">Kode</th>
                  <th className="py-2.5 px-4 font-semibold">Nama</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Bobot</th>
                  <th className="py-2.5 px-4 font-semibold">Atribut</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {criteria.map((criterion) => (
                  <tr key={criterion.id} className="hover:bg-surface/60">
                    <td className="py-2.5 px-4 font-mono font-bold text-crimson">
                      {criterion.code}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-ink">
                      {criterion.name}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-ink">
                      {criterion.weight.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-[10px] font-bold uppercase text-body">
                      {criterion.attribute}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(criterion.id, criterion.name)}
                        aria-label={`Hapus kriteria ${criterion.name}`}
                        className="p-1.5 text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
                {criteria.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-muted">
                      Belum ada kriteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <form
          action={createCriteria}
          className="bg-paper border border-hairline p-4 space-y-3"
        >
          <h3 className="font-display font-semibold text-[13px] text-ink">
            Tambah Kriteria
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="criteria-code" className="text-[11px] font-semibold text-body">
                Kode
              </label>
              <input
                id="criteria-code"
                name="code"
                required
                placeholder="C6"
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="criteria-weight" className="text-[11px] font-semibold text-body">
                Bobot (0-1)
              </label>
              <input
                id="criteria-weight"
                name="weight"
                type="number"
                step="0.01"
                min="0"
                max="1"
                required
                placeholder="0.20"
                className={inputClass}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="criteria-name" className="text-[11px] font-semibold text-body">
              Nama Kriteria
            </label>
            <input
              id="criteria-name"
              name="name"
              required
              placeholder="Akses Transportasi"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="criteria-attribute" className="text-[11px] font-semibold text-body">
              Atribut
            </label>
            <select id="criteria-attribute" name="attribute" className={inputClass}>
              <option value="BENEFIT">BENEFIT</option>
              <option value="COST">COST</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full min-h-10 bg-crimson hover:bg-crimson-hover text-cream border-[1.5px] border-ink text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Simpan Kriteria
          </button>
          <p className="text-[11px] text-muted leading-relaxed">
            Kriteria baru otomatis mendapat nilai awal di matriks kecocokan dan ikut
            dihitung. Pastikan total bobot tetap 1.00.
          </p>
        </form>
      </div>

      <CriteriaAccordion criteria={criteria} />
    </section>
  );
}
