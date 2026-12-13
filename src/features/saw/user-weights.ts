/**
 * Helper murni untuk kustomisasi bobot SAW di sisi pengguna (/rekomendasi).
 * Tidak mengubah bobot master Admin di database dan mempertahankan rumus SAW:
 *   V_i = Σ (w_j × r_ij)
 */

export type WeightInputMode = "auto" | "manual";

export interface UserWeightPreset {
  id: string;
  label: string;
  description: string;
  weights: Record<string, number>;
}

export const USER_WEIGHT_PRESETS: UserWeightPreset[] = [
  {
    id: "hemat",
    label: "Prioritas Hemat",
    description: "Harga bulanan paling dominan (45%).",
    weights: { C1: 0.45, C2: 0.2, C3: 0.2, C4: 0.05, C5: 0.1 },
  },
  {
    id: "dekat",
    label: "Dekat Kampus",
    description: "Jarak ke titik acuan paling utama (40%).",
    weights: { C1: 0.2, C2: 0.2, C3: 0.4, C4: 0.1, C5: 0.1 },
  },
  {
    id: "fasilitas",
    label: "Fasilitas Lengkap",
    description: "Mengutamakan kelengkapan fasilitas (45%).",
    weights: { C1: 0.15, C2: 0.45, C3: 0.15, C4: 0.15, C5: 0.1 },
  },
  {
    id: "seimbang",
    label: "Bobot Merata",
    description: "Semua kriteria dinilai setara (20% tiap kriteria).",
    weights: { C1: 0.2, C2: 0.2, C3: 0.2, C4: 0.2, C5: 0.2 },
  },
];

export interface ManualWeightValidation {
  valid: boolean;
  total: number;
  diff: number;
  error: string | null;
}

/**
 * Mode A (Otomatis/Slider): menormalisasi nilai slider bebas (0-100) agar total tepat = 1.0000.
 */
export function normalizeUserWeights(
  rawWeights: Record<string, number>,
  codes: string[]
): Record<string, number> {
  if (codes.length === 0) return {};

  const sanitized = codes.map((code) => {
    const val = rawWeights[code];
    return typeof val === "number" && Number.isFinite(val) && val > 0 ? val : 0;
  });

  const sum = sanitized.reduce((acc, v) => acc + v, 0);
  const result: Record<string, number> = {};

  if (sum <= 0) {
    const equal = parseFloat((1 / codes.length).toFixed(4));
    let running = 0;
    codes.forEach((code, idx) => {
      if (idx === codes.length - 1) {
        result[code] = parseFloat((1 - running).toFixed(4));
      } else {
        result[code] = equal;
        running += equal;
      }
    });
    return result;
  }

  let running = 0;
  let maxIdx = 0;
  for (let i = 0; i < codes.length; i++) {
    if (sanitized[i] > sanitized[maxIdx]) maxIdx = i;
    const w = parseFloat((sanitized[i] / sum).toFixed(4));
    result[codes[i]] = w;
    running += w;
  }

  // Koreksi selisih pembulatan (mis. ±0.0001) pada bobot terbesar agar total selalu tepat 1.0000
  const residue = parseFloat((1 - running).toFixed(4));
  if (residue !== 0) {
    const maxCode = codes[maxIdx];
    result[maxCode] = parseFloat(Math.max(0, result[maxCode] + residue).toFixed(4));
  }

  return result;
}

/**
 * Mode B (Manual): memvalidasi bahwa setiap bobot berada di [0, 1] dan total tepat = 1.00 (100%).
 */
export function validateManualWeights(
  manualWeights: Record<string, number>,
  codes: string[]
): ManualWeightValidation {
  if (codes.length === 0) {
    return { valid: false, total: 0, diff: -1, error: "Kriteria belum tersedia." };
  }

  let sum = 0;
  for (const code of codes) {
    const val = manualWeights[code];
    if (typeof val !== "number" || !Number.isFinite(val)) {
      return {
        valid: false,
        total: 0,
        diff: -1,
        error: `Bobot kriteria ${code} harus berupa angka valid.`,
      };
    }
    if (val < 0 || val > 1) {
      return {
        valid: false,
        total: parseFloat(sum.toFixed(4)),
        diff: parseFloat((sum - 1).toFixed(4)),
        error: `Bobot kriteria ${code} harus berada di antara 0.00 sampai 1.00.`,
      };
    }
    sum += val;
  }

  const total = parseFloat(sum.toFixed(4));
  const diff = parseFloat((total - 1).toFixed(4));

  if (Math.abs(diff) > 0.0005) {
    const statusText =
      diff < 0
        ? `Kurang ${Math.abs(diff).toFixed(2)} (${Math.round(Math.abs(diff) * 100)}%) lagi.`
        : `Kelebihan ${diff.toFixed(2)} (${Math.round(diff * 100)}%).`;
    return {
      valid: false,
      total,
      diff,
      error: `Total bobot harus tepat 1.00 (100%). ${statusText}`,
    };
  }

  return { valid: true, total, diff: 0, error: null };
}

export interface SawWeightedItem {
  id: string;
  score: number;
  ranking: number;
  saw: {
    rawScores: Record<string, number>;
    normalizedScores: Record<string, number>;
    weightedScores: Record<string, number>;
  };
}

/**
 * Menghitung ulang skor preferensi V_i, kontribusi terbobot (w_j × r_ij), dan urutan peringkat
 * berdasarkan bobot pilihan user tanpa mengubah matriks normalisasi r_ij.
 */
export function recalculateRecommendationsWithWeights<T extends SawWeightedItem>(
  items: T[],
  codes: string[],
  weights: Record<string, number>
): T[] {
  const recalculated = items.map((item, originalIndex) => {
    let rawTotal = 0;
    const weightedScores: Record<string, number> = {};

    for (const code of codes) {
      const w = weights[code] ?? 0;
      const r = item.saw.normalizedScores[code] ?? 0;
      const contrib = w * r;
      rawTotal += contrib;
      weightedScores[code] = parseFloat(contrib.toFixed(4));
    }

    return {
      originalIndex,
      item: {
        ...item,
        score: parseFloat(rawTotal.toFixed(4)),
        saw: {
          ...item.saw,
          weightedScores,
        },
      },
    };
  });

  recalculated.sort((a, b) => {
    if (b.item.score !== a.item.score) {
      return b.item.score - a.item.score;
    }
    return a.originalIndex - b.originalIndex;
  });

  return recalculated.map((entry, idx) => ({
    ...entry.item,
    ranking: idx + 1,
  }));
}
