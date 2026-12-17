import { calculateDynamicSAWDetails } from "@/features/saw/engine";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { RekomendasiClient, type RecommendationsPayload } from "./RekomendasiClient";

export const metadata = {
  title: "Rekomendasi Untukmu | KosRank",
  description:
    "Pilihan kos paling cocok di sekitar titik acuan lokasi pilihanmu, dihitung otomatis dengan metode SPK SAW dari harga, fasilitas, jarak, ukuran kamar, dan rating.",
};

interface RekomendasiSearchParams {
  lat?: string;
  lng?: string;
}

function parseCoord(raw: string | undefined, min: number, max: number): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return undefined;
  return num;
}

export default async function RekomendasiPage({
  searchParams,
}: {
  searchParams: Promise<RekomendasiSearchParams>;
}) {
  const params = await searchParams;
  const parsedLat = parseCoord(params.lat, -90, 90);
  const parsedLng = parseCoord(params.lng, -180, 180);

  const hasValidPair = parsedLat !== undefined && parsedLng !== undefined;
  const [result, criteriaRubric] = await Promise.all([
    calculateDynamicSAWDetails(
      hasValidPair ? parsedLat : undefined,
      hasValidPair ? parsedLng : undefined
    ),
    prisma.criteria.findMany({
      include: { subCriteria: { orderBy: { score: "asc" } } },
      orderBy: { code: "asc" },
    }),
  ]);

  const session = await auth();
  const canManage = Boolean(session?.user?.id);

  const criteriaSignature = criteriaRubric
    .map(
      (criterion) =>
        `${criterion.code}:${criterion.weight}:${criterion.attribute}:${criterion.subCriteria
          .map((sub) => `${sub.id}:${sub.value}:${sub.score}`)
          .join(",")}`
    )
    .join("|");

  const initialData: RecommendationsPayload = {
    reference: result.reference,
    criteria: result.criteria,
    extrema: result.extrema,
    subCriteria: Object.fromEntries(
      criteriaRubric.map((criterion) => [
        criterion.code,
        criterion.subCriteria.map((sub) => ({
          id: sub.id,
          name: sub.name,
          value: sub.value,
          score: sub.score,
        })),
      ])
    ),
    data: result.ranked.map((item) => ({
      id: item.kos.id,
      name: item.kos.name,
      slug: item.kos.slug,
      price: item.kos.price,
      roomSize: item.kos.roomSize,
      address: item.kos.address,
      campus: item.kos.campus,
      genderType: item.kos.genderType,
      transit: item.kos.transit,
      rating: item.kos.rating,
      facilityCount: item.kos.facilities.length,
      latitude: item.kos.latitude,
      longitude: item.kos.longitude,
      score: item.score,
      ranking: item.ranking,
      distanceMeters: item.distanceMeters,
      image: item.kos.images[0]?.url || null,
      saw: {
        rawScores: item.rawScores,
        normalizedScores: item.normalizedScores,
        weightedScores: item.weightedScores,
      },
    })),
  };

  return (
    <RekomendasiClient
      key={criteriaSignature}
      initialData={initialData}
      canManage={canManage}
      adminCriteria={criteriaRubric}
    />
  );
}
