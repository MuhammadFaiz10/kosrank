import { describe, expect, it } from "vitest";
import {
  normalizeUserWeights,
  recalculateRecommendationsWithWeights,
  validateManualWeights,
} from "./user-weights";

const CODES = ["C1", "C2", "C3", "C4", "C5"];

describe("user-weights SAW helper", () => {
  it("normalizes arbitrary slider values to sum exactly to 1.0000", () => {
    const normalized = normalizeUserWeights(
      { C1: 60, C2: 30, C3: 30, C4: 15, C5: 15 },
      CODES
    );
    const sum = Object.values(normalized).reduce((acc, v) => acc + v, 0);
    expect(sum).toBeCloseTo(1, 4);
    expect(normalized.C1).toBe(0.4);
    expect(normalized.C2).toBe(0.2);
    expect(normalized.C3).toBe(0.2);
    expect(normalized.C4).toBe(0.1);
    expect(normalized.C5).toBe(0.1);
  });

  it("falls back to equal weights when all sliders are zero", () => {
    const normalized = normalizeUserWeights(
      { C1: 0, C2: 0, C3: 0, C4: 0, C5: 0 },
      CODES
    );
    expect(normalized).toEqual({
      C1: 0.2,
      C2: 0.2,
      C3: 0.2,
      C4: 0.2,
      C5: 0.2,
    });
  });

  it("validates manual weights requiring exact total 1.00", () => {
    expect(
      validateManualWeights({ C1: 0.3, C2: 0.3, C3: 0.2, C4: 0.1, C5: 0.1 }, CODES)
    ).toEqual({ valid: true, total: 1, diff: 0, error: null });

    const under = validateManualWeights(
      { C1: 0.3, C2: 0.2, C3: 0.2, C4: 0.1, C5: 0.1 },
      CODES
    );
    expect(under.valid).toBe(false);
    expect(under.total).toBe(0.9);
    expect(under.error).toContain("Kurang 0.10");

    const over = validateManualWeights(
      { C1: 0.4, C2: 0.3, C3: 0.2, C4: 0.1, C5: 0.1 },
      CODES
    );
    expect(over.valid).toBe(false);
    expect(over.total).toBe(1.1);
    expect(over.error).toContain("Kelebihan 0.10");
  });

  it("recalculates weighted scores, total V, and reorders rankings when user weights change", () => {
    const items = [
      {
        id: "kos-murah",
        score: 0.7,
        ranking: 2,
        saw: {
          rawScores: { C1: 100, C2: 40, C3: 60, C4: 60, C5: 60 },
          normalizedScores: { C1: 1.0, C2: 0.4, C3: 0.6, C4: 0.6, C5: 0.6 },
          weightedScores: { C1: 0.3, C2: 0.12, C3: 0.12, C4: 0.06, C5: 0.06 },
        },
      },
      {
        id: "kos-fasilitas",
        score: 0.82,
        ranking: 1,
        saw: {
          rawScores: { C1: 40, C2: 100, C3: 80, C4: 100, C5: 100 },
          normalizedScores: { C1: 0.4, C2: 1.0, C3: 0.8, C4: 1.0, C5: 1.0 },
          weightedScores: { C1: 0.12, C2: 0.3, C3: 0.16, C4: 0.1, C5: 0.1 },
        },
      },
    ];

    // User prioritizes price heavily (C1 = 0.80)
    const reranked = recalculateRecommendationsWithWeights(items, CODES, {
      C1: 0.8,
      C2: 0.05,
      C3: 0.05,
      C4: 0.05,
      C5: 0.05,
    });

    expect(reranked[0].id).toBe("kos-murah");
    expect(reranked[0].ranking).toBe(1);
    expect(reranked[0].score).toBe(0.91);
    expect(reranked[0].saw.weightedScores.C1).toBe(0.8);

    expect(reranked[1].id).toBe("kos-fasilitas");
    expect(reranked[1].ranking).toBe(2);
    expect(reranked[1].score).toBe(0.51);
  });
});
