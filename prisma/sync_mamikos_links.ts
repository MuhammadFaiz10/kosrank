import { bindLocalD1 } from "./d1-bind";
import { prisma } from "../src/lib/prisma";
import { loadMamikosUrlByName } from "./mamikos-links";

let disposeD1: (() => Promise<void>) | undefined;

async function main() {
  disposeD1 = await bindLocalD1();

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
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await disposeD1?.();
  });
