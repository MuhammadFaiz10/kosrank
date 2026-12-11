import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateDynamicSAWDetails } from "@/features/saw/engine";

const coordinateSchema = z.object({
  lat: z.coerce.number().finite().min(-90, "Latitude minimal -90").max(90, "Latitude maksimal 90"),
  lng: z.coerce.number().finite().min(-180, "Longitude minimal -180").max(180, "Longitude maksimal 180"),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const latStr = searchParams.get("lat");
    const lngStr = searchParams.get("lng");

    let lat: number | undefined;
    let lng: number | undefined;

    if (latStr !== null || lngStr !== null) {
      if (!latStr || !lngStr) {
        return NextResponse.json(
          {
            success: false,
            error: "Parameter lat dan lng harus diisi bersamaan.",
          },
          { status: 400 }
        );
      }

      const parsed = coordinateSchema.safeParse({ lat: latStr, lng: lngStr });
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: parsed.error.issues[0]?.message || "Koordinat tidak valid.",
          },
          { status: 400 }
        );
      }

      lat = parsed.data.lat;
      lng = parsed.data.lng;
    }

    const result = await calculateDynamicSAWDetails(lat, lng);

    const data = result.ranked.map((item) => ({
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
    }));

    return NextResponse.json({
      success: true,
      reference: result.reference,
      criteria: result.criteria,
      extrema: result.extrema,
      data,
    });
  } catch (error: unknown) {
    console.error("Error in dynamic recommendations API:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
