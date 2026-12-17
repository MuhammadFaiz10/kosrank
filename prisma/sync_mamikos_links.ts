import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { loadMamikosUrlByName } from "./mamikos-links";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const links = loadMamikosUrlByName();
  const kosList = await prisma.kos.findMany({
    select: { id: true, name: true, booking_url: true },
  });

  let updated = 0;
  let unchanged = 0;
  const missing: string[] = [];

  for (const kos of kosList) {
    const url = links.get(kos.name);
    if (!url) {
      missing.push(kos.name);
      continue;
    }
    if (kos.booking_url === url) {
      unchanged++;
      continue;
    }
    await prisma.kos.update({
      where: { id: kos.id },
      data: { booking_url: url },
    });
    updated++;
  }

  console.log(
    `✅ ${updated} link diperbarui, ${unchanged} sudah sesuai, ${missing.length} tanpa link dari arsip (dari ${kosList.length} kos)`
  );
  if (missing.length > 0) {
    console.log("Kos tanpa link arsip:");
    for (const name of missing.slice(0, 20)) console.log(`  - ${name}`);
    if (missing.length > 20) console.log(`  ... dan ${missing.length - 20} lainnya`);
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
