/**
 * Helper pembentuk dan validator URL eksternal Mamikos untuk redirect pemesanan kos.
 */

const MAMIKOS_BASE_SEARCH_URL = "https://mamikos.com/cari";

function toUrlSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Menghasilkan URL pencarian Mamikos yang relevan dengan nama dan lokasi kos.
 */
export function buildMamikosBookingUrl(name: string, area?: string | null): string {
  const cleanName = name.trim();
  const cleanArea = (area ?? "").trim();

  const lowerName = cleanName.toLowerCase();
  const areaToken = cleanArea.split(",")[0]?.trim() ?? "";
  const needsArea =
    areaToken.length > 0 && !lowerName.includes(areaToken.toLowerCase());
  const needsDepok =
    !lowerName.includes("depok") && !areaToken.toLowerCase().includes("depok");

  const queryParts = [cleanName];
  if (needsArea) queryParts.push(areaToken);
  if (needsDepok) queryParts.push("Depok");

  const slug = toUrlSlug(queryParts.join(" "));
  if (!slug) return `${MAMIKOS_BASE_SEARCH_URL}/depok/all/bulanan/0-15000000`;

  return `${MAMIKOS_BASE_SEARCH_URL}/${slug}/all/bulanan/0-15000000`;
}

/**
 * Memastikan link booking adalah URL HTTP/HTTPS yang valid sebelum dipakai sebagai href.
 */
export function isValidExternalBookingUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
