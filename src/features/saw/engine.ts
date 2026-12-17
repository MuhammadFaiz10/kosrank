import { prisma } from "@/lib/prisma";
import {
  calculateDistance,
  computeSAWMatrix,
  facilityLevelFromCount,
  getC1Score,
  getC2Score,
  getC3Score,
  getC4Score,
  getC5Score,
  parseRoomArea,
  SEEDED_KOS_SCORES,
  UBSI_MARGONDA_COORDS,
} from "./scorers";

// Re-export API murni agar import lama tetap bekerja
export * from "./scorers";

export interface DynamicSAWCriteria {
  code: string;
  name: string;
  weight: number;
  attribute: "COST" | "BENEFIT";
}

export interface DynamicSAWRankedItem<TKos> {
  kos: TKos;
  score: number;
  ranking: number;
  distanceMeters: number;
  rawScores: Record<string, number>;
  normalizedScores: Record<string, number>;
  weightedScores: Record<string, number>;
}

/**
 * Menghitung ranking SAW dinamis beserta rincian transparansi (bobot, skor mentah,
 * normalisasi, dan kontribusi terbobot) berdasarkan koordinat referensi.
 */
export async function calculateDynamicSAWDetails(customLat?: number, customLng?: number) {
  const targetLat = customLat ?? UBSI_MARGONDA_COORDS.lat;
  const targetLng = customLng ?? UBSI_MARGONDA_COORDS.lng;

  // 1. Get criteria
  const criteriaList = await prisma.criteria.findMany({
    orderBy: { code: "asc" },
  });

  // 2. Get active kos listings
  const kosList = await prisma.kos.findMany({
    where: { isActive: true },
    include: {
      facilities: {
        include: { facility: true },
      },
      images: true,
      ratingKecocokan: { select: { criteriaCode: true, nilai: true } },
    },
  });

  const criteria: DynamicSAWCriteria[] = criteriaList.map((c) => ({
    code: c.code,
    name: c.name,
    weight: c.weight,
    attribute: c.attribute,
  }));

  if (kosList.length === 0 || criteriaList.length === 0) {
    return {
      reference: { lat: targetLat, lng: targetLng },
      criteria,
      extrema: {} as Record<string, { min: number; max: number }>,
      ranked: [] as DynamicSAWRankedItem<(typeof kosList)[number]>[],
    };
  }

  // Map criteria weight lookup
  const weights: Record<string, number> = {};
  const attributes: Record<string, "COST" | "BENEFIT"> = {};
  for (const c of criteriaList) {
    weights[c.code] = c.weight;
    attributes[c.code] = c.attribute;
  }

  // 3. Score calculation
  const scoreMatrix: Record<string, Record<string, number>> = {};
  const distances: Record<string, number> = {};

  for (const kos of kosList) {
    scoreMatrix[kos.id] = {};

    // Calculate distance
    const distMeters = calculateDistance(kos.latitude, kos.longitude, targetLat, targetLng);
    distances[kos.id] = distMeters;
    const distKm = distMeters / 1000;

    // Ranking global murni dari data — tanpa override nama (override hanya
    // untuk tampilan terisolasi /saw via getSAWCalculationDetails)
    const baseScores: Record<string, number> = {
      C1: getC1Score(kos.price),
      C2: getC2Score(facilityLevelFromCount(kos.facilities.length)),
      C3: getC3Score(distKm),
      C4: getC4Score(parseRoomArea(kos.roomSize)),
      C5: getC5Score(kos.rating),
    };

    for (const criterion of criteriaList) {
      scoreMatrix[kos.id][criterion.code] =
        criterion.code in baseScores
          ? baseScores[criterion.code]
          : kos.ratingKecocokan.find(
              (rating) => rating.criteriaCode === criterion.code
            )?.nilai ?? 0;
    }
  }

  // 4-5. Normalization + weighted sum (pure, shared math)
  const criteriaCodes = criteriaList.map((c) => c.code);
  const { ranked: scoredList, normalMatrix, weightedMatrix, extrema } = computeSAWMatrix(
    kosList.map((k) => k.id),
    scoreMatrix,
    weights,
    attributes,
    criteriaCodes
  );

  const kosById = new Map(kosList.map((k) => [k.id, k]));
  const ranked: DynamicSAWRankedItem<(typeof kosList)[number]>[] = [];

  scoredList.forEach((entry, index) => {
    const kos = kosById.get(entry.id);
    if (!kos) return;

    const normalizedRounded: Record<string, number> = {};
    for (const code of criteriaCodes) {
      normalizedRounded[code] = parseFloat((normalMatrix[kos.id]?.[code] ?? 0).toFixed(4));
    }

    ranked.push({
      kos,
      score: entry.score,
      ranking: index + 1,
      distanceMeters: Math.round(distances[kos.id]),
      rawScores: scoreMatrix[kos.id],
      normalizedScores: normalizedRounded,
      weightedScores: weightedMatrix[kos.id] ?? {},
    });
  });

  return {
    reference: { lat: targetLat, lng: targetLng },
    criteria,
    extrema,
    ranked,
  };
}

/**
 * Calculates dynamic SAW ranks based on custom coordinates.
 * Used for dynamic frontend personalization without database mutations.
 */
export async function calculateDynamicSAW(customLat?: number, customLng?: number) {
  const { ranked } = await calculateDynamicSAWDetails(customLat, customLng);
  return ranked.map(({ kos, score, distanceMeters }) => ({
    kos,
    score,
    distanceMeters,
  }));
}

/**
 * Standard background updater function that runs SAW against default coordinate (UBSI Margonda)
 * and updates the database with rankings.
 */
export async function calculateAndUpdateSAW() {
  const ranked = await calculateDynamicSAW();

  if (ranked.length === 0) return [];

  // Update rankings in database
  await prisma.$transaction(
    ranked.map((item, index) =>
      prisma.kos.update({
        where: { id: item.kos.id },
        data: {
          finalScore: item.score,
          ranking: index + 1,
        },
      })
    )
  );

  return ranked.map((item) => ({ id: item.kos.id, score: item.score }));
}

export async function getSAWCalculationDetails(kosIds?: string[], useSeededScores = false) {
  const criteriaList = await prisma.criteria.findMany({
    orderBy: { code: "asc" },
  });

  const whereClause = kosIds && kosIds.length > 0
    ? { isActive: true, id: { in: kosIds } }
    : { isActive: true };

  const kosList = await prisma.kos.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      facilities: {
        include: { facility: true },
      },
      ratingKecocokan: { select: { criteriaCode: true, nilai: true } },
    },
  });

  // map weight lookup
  const weights: Record<string, number> = {};
  const attributes: Record<string, "COST" | "BENEFIT"> = {};
  for (const c of criteriaList) {
    weights[c.code] = c.weight;
    attributes[c.code] = c.attribute;
  }

  const scoreMatrix: Record<string, Record<string, number>> = {};
  const targetLat = UBSI_MARGONDA_COORDS.lat;
  const targetLng = UBSI_MARGONDA_COORDS.lng;
  const criteriaCodes = criteriaList.map((criterion) => criterion.code);

  for (const kos of kosList) {
    scoreMatrix[kos.id] = {};
    const distMeters = calculateDistance(kos.latitude, kos.longitude, targetLat, targetLng);
    const distKm = distMeters / 1000;
    const isSeeded = SEEDED_KOS_SCORES[kos.name];
    // Override skor eksak Excel hanya untuk tampilan terisolasi 5 alternatif (/saw)
    const useSeeded = useSeededScores && isSeeded;

    const baseScores: Record<string, number> = {
      C1: useSeeded ? isSeeded.C1 : getC1Score(kos.price),
      C2: useSeeded ? isSeeded.C2 : getC2Score(facilityLevelFromCount(kos.facilities.length)),
      C3: useSeeded ? isSeeded.C3 : getC3Score(distKm),
      C4: useSeeded ? isSeeded.C4 : getC4Score(parseRoomArea(kos.roomSize)),
      C5: useSeeded ? isSeeded.C5 : getC5Score(kos.rating),
    };

    for (const code of criteriaCodes) {
      scoreMatrix[kos.id][code] =
        code in baseScores
          ? baseScores[code]
          : kos.ratingKecocokan.find(
              (rating) => rating.criteriaCode === code
            )?.nilai ?? 0;
    }
  }

  const normalMatrix: Record<string, Record<string, number>> = {};

  for (const code of criteriaCodes) {
    const values = kosList.map((k) => scoreMatrix[k.id][code] || 0);
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values.filter((v) => v > 0));

    for (const kos of kosList) {
      if (!normalMatrix[kos.id]) normalMatrix[kos.id] = {};
      const xij = scoreMatrix[kos.id][code] || 0;
      const attr = attributes[code] || "BENEFIT";

      if (attr === "BENEFIT") {
        // BENEFIT: nilai lebih besar = lebih baik → xij / max
        normalMatrix[kos.id][code] = maxVal > 0 ? xij / maxVal : 0;
      } else {
        // COST: nilai lebih kecil = lebih baik → min / xij
        normalMatrix[kos.id][code] = xij > 0 ? minVal / xij : 0;
      }
    }
  }

  const ranked = kosList.map((kos) => {
    let score = 0;
    const steps: Record<string, string> = {};
    for (const code of criteriaCodes) {
      const rij = normalMatrix[kos.id][code] || 0;
      const wj = weights[code] || 0;
      score += wj * rij;
      steps[code] = `(${wj} × ${rij.toFixed(4)})`;
    }

    return {
      kos,
      score: parseFloat(score.toFixed(4)),
      steps,
    };
  });

  ranked.sort((a, b) => b.score - a.score);

  return {
    criteriaList,
    kosList,
    scoreMatrix,
    normalMatrix,
    weights,
    ranked,
  };
}
