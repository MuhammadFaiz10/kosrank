import { prisma } from "@/lib/prisma";
import {
  calculateDistance,
  facilityLevelFromCount,
  parseRoomArea,
  rankFromScoreMatrix,
  scoreKosWithSubCriteria,
  SEEDED_KOS_SCORES,
  type SubCriteriaRule,
  UBSI_MARGONDA_COORDS,
} from "./scorers";

// Re-export API murni agar import lama tetap bekerja
export * from "./scorers";

/**
 * Calculates dynamic SAW ranks based on custom coordinates.
 * Used for dynamic frontend personalization without database mutations.
 */
export async function calculateDynamicSAW(customLat?: number, customLng?: number) {
  const hasCustomCoords = customLat != null && customLng != null;
  const targetLat = customLat ?? UBSI_MARGONDA_COORDS.lat;
  const targetLng = customLng ?? UBSI_MARGONDA_COORDS.lng;

  // 1. Get criteria beserta sub-kriteria dari DB
  const criteriaList = await prisma.criteria.findMany({
    include: { subCriteria: true },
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
      ratingKecocokan: true,
    },
  });

  if (kosList.length === 0 || criteriaList.length === 0) return [];

  // Map criteria weight, attribute, dan sub-kriteria lookup
  const weights: Record<string, number> = {};
  const attributes: Record<string, "COST" | "BENEFIT"> = {};
  const subCriteriaByCode: Record<string, SubCriteriaRule[]> = {};
  for (const c of criteriaList) {
    weights[c.code] = c.weight;
    attributes[c.code] = c.attribute;
    subCriteriaByCode[c.code] = c.subCriteria.map((s) => ({ value: s.value, score: s.score }));
  }

  // 3. Score calculation (memakai rubrik SubCriteria di DB + konsisten dengan modul SPK)
  const scoreMatrix: Record<string, Record<string, number>> = {};
  const distances: Record<string, number> = {};

  for (const kos of kosList) {
    scoreMatrix[kos.id] = {};

    const distMeters = calculateDistance(kos.latitude, kos.longitude, targetLat, targetLng);
    distances[kos.id] = distMeters;
    const distKm = hasCustomCoords ? distMeters / 1000 : (kos.jarakKm ?? distMeters / 1000);

    const teksCount = kos.fasilitasTeks
      ? kos.fasilitasTeks.split(";").filter((s) => s.trim()).length
      : 0;
    const facilityCount = teksCount || kos.facilities.length;
    const fasilitasLevel = kos.fasilitasLevel ?? facilityLevelFromCount(facilityCount);
    const area =
      kos.panjangM && kos.lebarM ? kos.panjangM * kos.lebarM : parseRoomArea(kos.roomSize);

    const baseScores = scoreKosWithSubCriteria(
      {
        price: kos.price,
        facilityCount,
        fasilitasLevel,
        distanceKm: distKm,
        area,
        rating: kos.rating,
      },
      subCriteriaByCode
    );

    for (const c of criteriaList) {
      if (c.code in baseScores) {
        scoreMatrix[kos.id][c.code] = baseScores[c.code as keyof typeof baseScores];
      } else {
        scoreMatrix[kos.id][c.code] =
          kos.ratingKecocokan.find((r) => r.criteriaCode === c.code)?.nilai ?? 20;
      }
    }
  }

  // 4-5. Normalization + weighted sum (pure, shared math)
  const criteriaCodes = criteriaList.map((c) => c.code);
  const scores = rankFromScoreMatrix(
    kosList.map((k) => k.id),
    scoreMatrix,
    weights,
    attributes,
    criteriaCodes
  );

  const scoreById = new Map(scores.map((s) => [s.id, s.score]));
  const ranked = kosList.map((kos) => ({
    kos,
    score: scoreById.get(kos.id) ?? 0,
    distanceMeters: Math.round(distances[kos.id]),
  }));

  // Sort by score descending
  ranked.sort((a, b) => b.score - a.score);

  return ranked;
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
    include: { subCriteria: true },
    orderBy: { code: "asc" },
  });

  const whereClause = kosIds && kosIds.length > 0
    ? { isActive: true, id: { in: kosIds } }
    : { isActive: true };

  const kosList = await prisma.kos.findMany({
    where: whereClause,
    orderBy: [{ kode: "asc" }, { createdAt: "desc" }],
    include: {
      facilities: {
        include: { facility: true },
      },
      ratingKecocokan: true,
    },
  });

  // map weight, attribute, dan sub-kriteria lookup
  const weights: Record<string, number> = {};
  const attributes: Record<string, "COST" | "BENEFIT"> = {};
  const subCriteriaByCode: Record<string, SubCriteriaRule[]> = {};
  for (const c of criteriaList) {
    weights[c.code] = c.weight;
    attributes[c.code] = c.attribute;
    subCriteriaByCode[c.code] = c.subCriteria.map((s) => ({ value: s.value, score: s.score }));
  }

  const scoreMatrix: Record<string, Record<string, number>> = {};
  const targetLat = UBSI_MARGONDA_COORDS.lat;
  const targetLng = UBSI_MARGONDA_COORDS.lng;

  for (const kos of kosList) {
    scoreMatrix[kos.id] = {};
    const distMeters = calculateDistance(kos.latitude, kos.longitude, targetLat, targetLng);
    const distKm = kos.jarakKm ?? distMeters / 1000;
    const isSeeded = SEEDED_KOS_SCORES[kos.name];
    // Override skor eksak Excel hanya untuk tampilan terisolasi 5 alternatif (/saw)
    const useSeeded = useSeededScores && isSeeded;

    const teksCount = kos.fasilitasTeks
      ? kos.fasilitasTeks.split(";").filter((s) => s.trim()).length
      : 0;
    const facilityCount = teksCount || kos.facilities.length;
    const fasilitasLevel = kos.fasilitasLevel ?? facilityLevelFromCount(facilityCount);
    const area =
      kos.panjangM && kos.lebarM ? kos.panjangM * kos.lebarM : parseRoomArea(kos.roomSize);

    const baseScores = scoreKosWithSubCriteria(
      {
        price: kos.price,
        facilityCount,
        fasilitasLevel,
        distanceKm: distKm,
        area,
        rating: kos.rating,
      },
      subCriteriaByCode
    );

    for (const c of criteriaList) {
      if (useSeeded && c.code in isSeeded) {
        scoreMatrix[kos.id][c.code] = isSeeded[c.code];
      } else if (c.code in baseScores) {
        scoreMatrix[kos.id][c.code] = baseScores[c.code as keyof typeof baseScores];
      } else {
        scoreMatrix[kos.id][c.code] =
          kos.ratingKecocokan.find((r) => r.criteriaCode === c.code)?.nilai ?? 20;
      }
    }
  }

  const normalMatrix: Record<string, Record<string, number>> = {};
  const criteriaCodes = criteriaList.map((c) => c.code);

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
      score: Math.round(score * 10000 + 1e-9) / 10000,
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
