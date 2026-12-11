import { prisma } from "@/lib/prisma";
import { ExploreClient, type AreaOption, type ExploreItem } from "@/components/explore/ExploreClient";

interface SearchParams {
  kampus?: string;
  lokasi?: string;
  gender?: string;
  minHarga?: string;
  maxHarga?: string;
  fasilitas?: string;
  page?: string;
}

// Kelurahan prioritas sesuai spesifikasi katalog (sekitar kampus UBSI Margonda)
const KELURAHAN_PRIORITAS = ["Margonda", "Kukusan", "Beji", "Pondok Cina", "Tanah Baru", "Kemiri Muka"];

const itemSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  roomSize: true,
  address: true,
  genderType: true,
  campus: true,
  rating: true,
  finalScore: true,
  ranking: true,
  images: { take: 1, select: { url: true } },
} as const;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const where: Record<string, unknown> = {};

  if (params.kampus) where.campus = params.kampus;
  if (params.gender) where.genderType = params.gender;
  if (params.minHarga || params.maxHarga) {
    where.price = {
      ...(params.minHarga ? { gte: parseInt(params.minHarga) } : {}),
      ...(params.maxHarga ? { lte: parseInt(params.maxHarga) } : {}),
    };
  }
  const fasilitasIds = params.fasilitas ? params.fasilitas.split(",").filter(Boolean) : [];
  if (fasilitasIds.length > 0) {
    where.facilities = {
      some: { facilityId: { in: fasilitasIds } },
    };
  }
  // Filter lokasi dipisah agar hitungan chip area bisa mengabaikan lokasi itu sendiri
  const base: Record<string, unknown> = { ...where };
  if (params.lokasi) {
    // Dukung beberapa area sekaligus: "Margonda,Beji" -> address/name mengandung salah satunya
    const terms = params.lokasi.split(",").map((t) => t.trim()).filter(Boolean);
    if (terms.length > 0) {
      where.OR = terms.flatMap((term) => [
        { address: { contains: term, mode: "insensitive" } },
        { name: { contains: term, mode: "insensitive" } },
      ]);
    }
  }

  const page = params.page ? parseInt(params.page) : 1;
  const itemsPerPage = 9;
  const skip = (page - 1) * itemsPerPage;

  const [kosList, totalCount, allFacilities, campusRows, areaRows, areaMatchRows, criteriaRows] = await Promise.all([
    prisma.kos.findMany({
      where,
      orderBy: [
        { ranking: { sort: "asc", nulls: "last" } },
        { createdAt: "desc" },
      ],
      skip,
      take: itemsPerPage,
      select: itemSelect,
    }),
    prisma.kos.count({ where }),
    prisma.facility.findMany({ orderBy: { name: "asc" } }),
    prisma.kos.findMany({ distinct: ["campus"], select: { campus: true }, orderBy: { campus: "asc" } }),
    prisma.kos.findMany({ select: { address: true, name: true } }),
    prisma.kos.findMany({ where: base, select: { address: true, name: true } }),
    prisma.criteria.findMany({ orderBy: { code: "asc" } }),
  ]);

  // Seluruh hasil filter (untuk mode preferensi: skor & urutan dihitung ulang di klien)
  const allRows = await prisma.kos.findMany({
    where,
    orderBy: [
      { ranking: { sort: "asc", nulls: "last" } },
      { createdAt: "desc" },
    ],
    select: {
      ...itemSelect,
      ratingKecocokan: { select: { criteriaCode: true, nilai: true } },
    },
  });

  const toExploreItem = (k: {
    id: string;
    name: string;
    slug: string;
    price: number;
    roomSize: string;
    address: string;
    genderType: string;
    campus: string;
    rating: number | null;
    finalScore: number | null;
    ranking: number | null;
    images: { url: string }[];
  }): ExploreItem => ({
    id: k.id,
    name: k.name,
    slug: k.slug,
    price: k.price,
    roomSize: k.roomSize,
    address: k.address,
    genderType: k.genderType,
    campus: k.campus,
    rating: k.rating,
    finalScore: k.finalScore,
    ranking: k.ranking,
    image: k.images[0]?.url ?? null,
  });

  const items: ExploreItem[] = kosList.map(toExploreItem);
  const allItems: ExploreItem[] = allRows.map(toExploreItem);

  const scoreMatrix: Record<string, Record<string, number>> = {};
  for (const k of allRows) {
    scoreMatrix[k.id] = Object.fromEntries(k.ratingKecocokan.map((r) => [r.criteriaCode, r.nilai]));
  }

  // Area dari data nyata: segmen pertama alamat sebagai kandidat,
  // lalu dihitung dengan semantik yang sama seperti query daftar (address/name mengandung area)
  // dan dengan memperhitungkan filter aktif lainnya, agar angka chip = jumlah hasil.
  const countByArea = new Map<string, number>();
  for (const row of areaRows) {
    const area = row.address.split(",")[0].trim();
    if (!area) continue;
    countByArea.set(area, (countByArea.get(area) ?? 0) + 1);
  }
  const candidates = [...countByArea.entries()]
    .sort((a, b) => {
      const ai = KELURAHAN_PRIORITAS.indexOf(a[0]);
      const bi = KELURAHAN_PRIORITAS.indexOf(b[0]);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return b[1] - a[1];
    })
    .slice(0, 12)
    .map(([name]) => name);

  const matchesArea = (row: { address: string; name: string }, area: string) =>
    row.address.toLowerCase().includes(area.toLowerCase()) ||
    row.name.toLowerCase().includes(area.toLowerCase());

  const areas: AreaOption[] = candidates.map((name) => ({
    name,
    count: areaMatchRows.filter((row) => matchesArea(row, name)).length,
  }));

  const criteria = criteriaRows.map((c) => ({
    code: c.code,
    name: c.name,
    weight: c.weight,
    attribute: c.attribute as "COST" | "BENEFIT",
  }));

  const campuses = campusRows.map((row) => row.campus);
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10 lg:py-14 text-left text-ink">
      {/* Header editorial */}
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.12em] text-muted font-medium">Katalog</p>
        <h1 className="font-display font-medium text-[30px] md:text-[38px] leading-[1.15] tracking-[-0.02em] text-ink mt-2">
          Cari kos di sekitar UBSI Margonda
        </h1>
        <p className="text-sm text-body mt-2">
          Kos diurutkan otomatis dari yang paling cocok. Geser <span className="font-semibold text-ink">Prioritas
          Kamu</span> di samping untuk mengurutkan ulang sesuai selera.
        </p>
      </div>

      <ExploreClient
        items={items}
        allItems={allItems}
        totalCount={totalCount}
        page={page}
        totalPages={totalPages}
        params={{
          kampus: params.kampus,
          lokasi: params.lokasi,
          gender: params.gender,
          minHarga: params.minHarga,
          maxHarga: params.maxHarga,
          fasilitas: params.fasilitas,
        }}
        facilities={allFacilities.map((f) => ({ id: f.id, name: f.name, type: f.type }))}
        campuses={campuses}
        areas={areas}
        criteria={criteria}
        scoreMatrix={scoreMatrix}
      />
    </div>
  );
}
