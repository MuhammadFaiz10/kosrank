import * as XLSX from "xlsx";
import path from "path";
import { isValidExternalBookingUrl } from "../src/lib/mamikos";

interface MamikosArchiveRow {
  room_name?: string;
  url?: string;
}

/**
 * Membaca arsip Mamikos Jabodetabek dan memetakan room_name -> URL listing asli.
 * Nama yang duplikat di arsip memakai URL pertama karena URL-nya identik.
 */
export function loadMamikosUrlByName(): Map<string, string> {
  const filePath = path.join(
    __dirname,
    "..",
    "archive",
    "Mamikos Jabodetabek Data.xlsx"
  );
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames.includes("Jabodetabek")
    ? "Jabodetabek"
    : workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json<MamikosArchiveRow>(
    workbook.Sheets[sheetName],
    { defval: "" }
  );

  const links = new Map<string, string>();
  for (const row of rows) {
    const name = String(row.room_name ?? "").trim();
    const url = String(row.url ?? "").trim();
    if (!name || !isValidExternalBookingUrl(url)) continue;
    if (!links.has(name)) links.set(name, url);
  }
  return links;
}
