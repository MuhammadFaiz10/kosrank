import { calculateDynamicSAWDetails } from "@/features/saw/engine";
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
  const result = await calculateDynamicSAWDetails(
    hasValidPair ? parsedLat : undefined,
    hasValidPair ? parsedLng : undefined
  );

  const initialData: RecommendationsPayload = {
    reference: result.reference,
    criteria: result.criteria,
    extrema: result.extrema,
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

  return <RekomendasiClient initialData={initialData} />;
}
