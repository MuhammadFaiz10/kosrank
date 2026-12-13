import { describe, expect, it } from "vitest";
import { buildMamikosBookingUrl, isValidExternalBookingUrl } from "./mamikos";

describe("mamikos url helper", () => {
  it("builds a relevant Mamikos search URL from kos name and area", () => {
    expect(buildMamikosBookingUrl("Kost Pondok Rindang Tipe C Beji Depok", "Beji, Depok")).toBe(
      "https://mamikos.com/cari/kost-pondok-rindang-tipe-c-beji-depok/all/bulanan/0-15000000"
    );
  });

  it("appends area and Depok when missing from kos name", () => {
    expect(buildMamikosBookingUrl("Griya Asri Tipe 1", "Cinere, Depok")).toBe(
      "https://mamikos.com/cari/griya-asri-tipe-1-cinere-depok/all/bulanan/0-15000000"
    );
  });

  it("validates external http/https booking URLs and rejects empty or unsafe values", () => {
    expect(isValidExternalBookingUrl("https://mamikos.com/cari/beji-depok/all/bulanan/0-15000000")).toBe(true);
    expect(isValidExternalBookingUrl("http://mamikos.com/room/contoh")).toBe(true);
    expect(isValidExternalBookingUrl("")).toBe(false);
    expect(isValidExternalBookingUrl("   ")).toBe(false);
    expect(isValidExternalBookingUrl(null)).toBe(false);
    expect(isValidExternalBookingUrl(undefined)).toBe(false);
    expect(isValidExternalBookingUrl("javascript:alert(1)")).toBe(false);
  });
});
