import { describe, expect, it } from "vitest";
import { fitTier } from "./fit-tier";

describe("fitTier", () => {
  it("mengembalikan Sangat cocok untuk skor 0.85 ke atas", () => {
    expect(fitTier(0.9)).toEqual({
      label: "Sangat cocok",
      className: "bg-skycta text-ink",
    });
    expect(fitTier(0.85)).toMatchObject({ label: "Sangat cocok" });
  });

  it("mengembalikan Cocok untuk skor 0.7 hingga di bawah 0.85", () => {
    expect(fitTier(0.75)).toMatchObject({ label: "Cocok" });
    expect(fitTier(0.7)).toMatchObject({ label: "Cocok" });
  });

  it("mengembalikan Menarik untuk skor 0.55 hingga di bawah 0.7", () => {
    expect(fitTier(0.6)).toMatchObject({ label: "Menarik" });
    expect(fitTier(0.55)).toMatchObject({ label: "Menarik" });
  });

  it("mengembalikan null untuk skor di bawah 0.55", () => {
    expect(fitTier(0.3)).toBeNull();
  });

  it("mengembalikan null untuk skor kosong atau tidak valid", () => {
    expect(fitTier(null)).toBeNull();
    expect(fitTier(undefined)).toBeNull();
    expect(fitTier(Number.NaN)).toBeNull();
  });
});
