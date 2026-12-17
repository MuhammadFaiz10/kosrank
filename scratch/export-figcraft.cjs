/* eslint-disable @typescript-eslint/no-require-imports */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const BASE = "http://localhost:3000";
const OUT = path.join(__dirname, "..", "figcraft-export");
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  return page;
}

async function capture(browser, url, file) {
  const page = await newPage(browser);
  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  } catch (e) {
    console.log(`  ! networkidle timeout untuk ${url}, lanjut`);
  }
  await sleep(1500);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.pdf({
    path: file,
    width: "1440px",
    height: `${Math.min(height, 20000)}px`,
    printBackground: true,
    pageRanges: "1",
  });
  await page.close();
  console.log(`  ✓ ${path.basename(file)} (${height}px)`);
}

async function login(browser, email, password) {
  const page = await newPage(browser);
  await page.goto(`${BASE}/auth/login`, { waitUntil: "networkidle2" });
  await page.type("#login-email", email);
  await page.type("#login-password", password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await sleep(2000);
  const who = await page.evaluate(() => window.location.pathname);
  console.log(`  login ${email} -> ${who}`);
  await page.close();
  return who;
}

async function getDetailSlug(browser) {
  const page = await newPage(browser);
  await page.goto(`${BASE}/rekomendasi`, { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  await sleep(800);
  const slug = await page.evaluate(() => {
    const a = document.querySelector('a[href^="/kos/"]');
    return a ? a.getAttribute("href") : null;
  });
  await page.close();
  return slug;
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome-stable",
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-prefers-reduced-motion"],
  });

  const detailHref = await getDetailSlug(browser);
  console.log(`detail kos: ${detailHref}`);

  // ─── 1. Pengunjung (anonim) ───
  console.log("== Pengunjung (tanpa login) ==");
  for (const [url, name] of [
    [`${BASE}/`, "landing"],
    [`${BASE}/explore`, "cari-kos"],
    [`${BASE}/rekomendasi`, "rekomendasi"],
    [`${BASE}/auth/login`, "login"],
    [`${BASE}/auth/register`, "register"],
    [`${BASE}${detailHref || "/kos"}`, "detail-kos"],
  ]) {
    await capture(browser, url, path.join(OUT, `01-pengunjung-${name}.pdf`));
  }

  // ─── 2. User (pencari kos) ───
  console.log("== User ==");
  await login(browser, "user@kosrank.com", "user123");
  for (const [url, name] of [
    [`${BASE}/dashboard`, "dashboard-booking-saya"],
    [`${BASE}/profile`, "profil"],
    [`${BASE}/explore`, "cari-kos-login"],
  ]) {
    await capture(browser, url, path.join(OUT, `02-user-${name}.pdf`));
  }

  // ─── 3. Super Admin ───
  console.log("== Super Admin ==");
  await login(browser, "superadmin@kosrank.com", "admin123");
  const adminPages = [
    [`${BASE}/admin`, "dashboard-admin"],
    [`${BASE}/admin/kos`, "kelola-kos"],
    [`${BASE}/admin/kos/new`, "tambah-kos"],
    [`${BASE}/admin/bookings`, "booking"],
    [`${BASE}/admin/users`, "pengguna"],
    [`${BASE}/admin/kriteria`, "kriteria"],
    [`${BASE}/admin/sub-kriteria`, "sub-kriteria"],
    [`${BASE}/admin/perhitungan`, "perhitungan"],
    [`${BASE}/admin/hasil-akhir`, "hasil-akhir"],
  ];
  for (const [url, name] of adminPages) {
    await capture(browser, url, path.join(OUT, `03-superadmin-${name}.pdf`));
  }

  // ─── 4. Seller ───
  console.log("== Seller ==");
  await login(browser, "seller1@kosrank.com", "seller123");
  for (const [url, name] of adminPages) {
    await capture(browser, url, path.join(OUT, `04-seller-${name}.pdf`));
  }

  await browser.close();
  console.log("SELESAI");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
