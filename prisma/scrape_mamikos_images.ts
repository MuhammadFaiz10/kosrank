/**
 * Menarik URL foto dari setiap halaman listing Mamikos yang cocok dengan
 * nama kos di data_kost.xlsx, lalu menyimpannya ke prisma/mamikos-images.json.
 *
 * Jalankan: npx tsx prisma/scrape_mamikos_images.ts
 */
import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";
import { loadMamikosUrlByName } from "./mamikos-links";

const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const MAX_IMAGES = 5;
const CONCURRENCY = 2;

interface ExcelRow {
  room_name?: string;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parsePhotoUrls(html: string): string[] {
  const photos: string[] = [];
  const re =
    /"photo_url":\{"small":"([^"]+)","medium":"([^"]+)","large":"([^"]+)"\}/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(html))) {
    const url = match[3].replace(/\\\//g, "/");
    if (
      url.startsWith("https://static.mamikos.com/uploads/cache/data/style/") &&
      !photos.includes(url)
    ) {
      photos.push(url);
    }
  }

  if (photos.length === 0) {
    const og = html.match(
      /<meta property="og:image" content="([^"]+)"/
    );
    if (
      og &&
      og[1].includes("/uploads/cache/data/style/")
    ) {
      photos.push(og[1].replace(/&amp;/g, "&"));
    }
  }

  return photos.slice(0, MAX_IMAGES);
}

async function fetchPhotos(url: string): Promise<string[]> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok) {
        const photos = parsePhotoUrls(await res.text());
        if (photos.length > 0) return photos;
      }
    } catch {
      // coba lagi dengan jeda lebih panjang
    }
    await sleep(800 * (attempt + 1));
  }
  return [];
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

async function main() {
  const dataPath = path.join(__dirname, "..", "data_kost.xlsx");
  const workbook = XLSX.readFile(dataPath);
  const sheetName = workbook.SheetNames.includes("Depok")
    ? "Depok"
    : workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json<ExcelRow>(
    workbook.Sheets[sheetName],
    { defval: "" }
  );

  const names = [
    ...new Set(
      rows
        .map((row) => String(row.room_name ?? "").trim())
        .filter(Boolean)
    ),
  ];

  const urlsByName = loadMamikosUrlByName();
  console.log(`🔎 ${names.length} nama kos, ${urlsByName.size} link arsip`);

  const outPath = path.join(__dirname, "mamikos-images.json");
  const existing: Record<string, string[]> = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, "utf8"))
    : {};
  const targets = names.filter((name) => !(existing[name]?.length));
  console.log(
    `📦 Sudah punya foto: ${names.length - targets.length}, perlu diambil: ${targets.length}`
  );

  let done = 0;
  const failed: string[] = [];
  const entries = await mapWithConcurrency(
    targets,
    CONCURRENCY,
    async (name): Promise<[string, string[]]> => {
    const rawUrl = urlsByName.get(name);
    if (!rawUrl) {
      failed.push(name);
      return [name, []];
    }

    const url = new URL(rawUrl);
    url.search = "";
    const photos = await fetchPhotos(url.toString());
    if (photos.length === 0) failed.push(name);

    done++;
    if (done % 10 === 0 || done === targets.length) {
      console.log(`  ${done}/${targets.length} selesai (${failed.length} gagal)`);
    }
    await sleep(350);
    return [name, photos];
    }
  );

  const mapping: Record<string, string[]> = { ...existing };
  for (const [name, photos] of entries) {
    if (photos.length > 0) mapping[name] = photos;
  }

  fs.writeFileSync(
    outPath,
    JSON.stringify(
      Object.fromEntries(Object.entries(mapping).sort(([a], [b]) => a.localeCompare(b))),
      null,
      2
    )
  );

  console.log(
    `✅ ${Object.keys(mapping).length}/${names.length} kos punya foto, ${failed.length} gagal/kosong`
  );
  if (failed.length > 0) {
    console.log("Gagal/kosong:", failed.slice(0, 20).join(", "));
  }
  console.log(`📝 Tersimpan di ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
