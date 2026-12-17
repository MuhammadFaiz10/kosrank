import "dotenv/config";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const imagesPath = path.join(__dirname, "mamikos-images.json");
  if (!fs.existsSync(imagesPath)) {
    throw new Error("prisma/mamikos-images.json belum ada. Jalankan npm run scrape:mamikos-images.");
  }
  const mapping: Record<string, string[]> = JSON.parse(
    fs.readFileSync(imagesPath, "utf8")
  );
  const replaceExisting = process.env.REPLACE_IMAGES === "1";

  const kosList = await prisma.kos.findMany({
    select: {
      id: true,
      name: true,
      images: { select: { id: true } },
    },
  });

  let updated = 0;
  let skipped = 0;
  let createdImages = 0;
  const missing: string[] = [];

  for (const kos of kosList) {
    const urls = mapping[kos.name];
    if (!urls || urls.length === 0) {
      missing.push(kos.name);
      continue;
    }
    if (kos.images.length > 0 && !replaceExisting) {
      skipped++;
      continue;
    }
    if (kos.images.length > 0) {
      await prisma.kosImage.deleteMany({ where: { kosId: kos.id } });
    }
    await prisma.kosImage.createMany({
      data: urls.map((url) => ({ kosId: kos.id, url })),
    });
    updated++;
    createdImages += urls.length;
  }

  console.log(
    `✅ ${updated} kos diperbarui (${createdImages} foto), ${skipped} dilewati karena sudah punya foto, ${missing.length} tanpa foto arsip (dari ${kosList.length} kos)`
  );
  if (missing.length > 0) {
    console.log("Kos tanpa foto:", missing.slice(0, 20).join(", "));
    if (missing.length > 20) console.log(`... dan ${missing.length - 20} lainnya`);
  }
  if (skipped > 0) {
    console.log("Gunakan REPLACE_IMAGES=1 untuk mengganti foto yang sudah ada.");
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
