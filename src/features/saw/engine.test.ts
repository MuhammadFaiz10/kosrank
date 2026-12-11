import { describe, it, expect } from "vitest";
import {
  SEEDED_KOS_SCORES,
  rankFromScoreMatrix,
  roundHalfUp2,
  facilityLevelFromCount,
  getC1Score,
  getC2Score,
  getC3Score,
  getC4Score,
  getC5Score,
  matchSubCriteriaScore,
  parseRoomArea,
  scoreKosWithSubCriteria,
} from "./engine";

// Bobot & atribut dari data_kost.xlsx (juga di-seed ke tabel Criteria)
const WEIGHTS: Record<string, number> = { C1: 0.3, C2: 0.3, C3: 0.2, C4: 0.1, C5: 0.1 };
const ATTRIBUTES: Record<string, "COST" | "BENEFIT"> = {
  C1: "COST",
  C2: "BENEFIT",
  C3: "COST",
  C4: "BENEFIT",
  C5: "BENEFIT",
};
const CODES = ["C1", "C2", "C3", "C4", "C5"];

describe("Scorer per kriteria (rubrik data_kost.xlsx)", () => {
  it("C1 harga (cost): <1jt=100, <2jt=80, <3jt=60, <4jt=40, >=4jt=20", () => {
    expect(getC1Score(999999)).toBe(100);
    expect(getC1Score(1000000)).toBe(80);
    expect(getC1Score(1700000)).toBe(80);
    expect(getC1Score(2000000)).toBe(60);
    expect(getC1Score(3100000)).toBe(40);
    expect(getC1Score(4000000)).toBe(20);
  });

  it("C2 fasilitas (benefit): level dari jumlah fasilitas, skor = level x 20", () => {
    expect(facilityLevelFromCount(5)).toBe(1);
    expect(facilityLevelFromCount(6)).toBe(2);
    expect(facilityLevelFromCount(8)).toBe(3);
    expect(facilityLevelFromCount(11)).toBe(4);
    expect(facilityLevelFromCount(14)).toBe(5);
    expect(getC2Score(facilityLevelFromCount(8))).toBe(60);
    expect(getC2Score(facilityLevelFromCount(14))).toBe(100);
  });

  it("C3 jarak (cost): 0-1=100, 1-5=80, 5-10=60, 10-15=40, >15=20", () => {
    expect(getC3Score(0.6)).toBe(100);
    expect(getC3Score(1)).toBe(100);
    expect(getC3Score(1.9)).toBe(80);
    expect(getC3Score(9)).toBe(60);
    expect(getC3Score(12.9)).toBe(40);
    expect(getC3Score(16)).toBe(20);
  });

  it("C4 ukuran ruangan (benefit) dari '3.5 x 3 meter'", () => {
    expect(parseRoomArea("3.5 x 3 meter")).toBeCloseTo(10.5);
    expect(getC4Score(6)).toBe(20);
    expect(getC4Score(7.5)).toBe(40);
    expect(getC4Score(9.99)).toBe(60);
    expect(getC4Score(12)).toBe(60);
    expect(getC4Score(20)).toBe(100);
  });

  it("C5 rating (benefit): null=20, <2=40, <3=60, <4=80, >=4=100", () => {
    expect(getC5Score(null)).toBe(20);
    expect(getC5Score(1.9)).toBe(40);
    expect(getC5Score(2.5)).toBe(60);
    expect(getC5Score(3.4)).toBe(80);
    expect(getC5Score(4.5)).toBe(100);
    expect(getC5Score(5.0)).toBe(100);
  });
});

describe("rankFromScoreMatrix — oracle data_kost.xlsx", () => {
  // Urutan alternatif sesuai Excel: A01..A05
  const ALTERNATIVES = [
    "Kost Noeks Cinere Depok",
    "Kost Pondok Rindang Tipe C Beji Depok",
    "Kost Singgahsini Taman Bunga Tipe C Cimanggis Depok",
    "Kost Singgahsini DFlory Tipe B Cinere Depok",
    "Kost Rumah Nimas Sawangan Depok",
  ];
  const ids = ALTERNATIVES;
  const matrix = Object.fromEntries(ids.map((id) => [id, SEEDED_KOS_SCORES[id]]));
  const ranked = rankFromScoreMatrix(ids, matrix, WEIGHTS, ATTRIBUTES, CODES);

  it("A04 (DFlory) = 0.9333, rank 1", () => {
    expect(ranked[0].id).toBe("Kost Singgahsini DFlory Tipe B Cinere Depok");
    expect(ranked[0].score).toBe(0.9333);
  });

  it("Urutan & skor lengkap sesuai Excel (2 desimal: 0.93, 0.9, 0.85, 0.69, 0.68)", () => {
    expect(ranked.map((r) => r.id)).toEqual([
      "Kost Singgahsini DFlory Tipe B Cinere Depok",
      "Kost Singgahsini Taman Bunga Tipe C Cimanggis Depok",
      "Kost Rumah Nimas Sawangan Depok",
      "Kost Noeks Cinere Depok",
      "Kost Pondok Rindang Tipe C Beji Depok",
    ]);
    expect(ranked.map((r) => r.score)).toEqual([0.9333, 0.9, 0.845, 0.69, 0.6767]);
    expect(ranked.map((r) => roundHalfUp2(r.score))).toEqual([0.93, 0.9, 0.85, 0.69, 0.68]);
  });

  it("Matrix kosong menghasilkan array kosong", () => {
    expect(rankFromScoreMatrix([], {}, {}, {}, CODES)).toEqual([]);
  });
});

describe("matchSubCriteriaScore & scoreKosWithSubCriteria — rubrik dinamis DB", () => {
  it("Mengikuti skor SubCriteria yang diubah (mis. harga & jarak dibalik)", () => {
    const customRubric = {
      C1: [
        { value: "<1000000", score: 20 },
        { value: "<2000000", score: 40 },
        { value: "<3000000", score: 60 },
        { value: "<4000000", score: 80 },
        { value: ">=4000000", score: 100 },
      ],
      C2: [
        { value: "<=5", score: 20 },
        { value: "6-7", score: 40 },
        { value: "8-10", score: 60 },
        { value: "11-13", score: 80 },
        { value: ">=14", score: 100 },
      ],
      C3: [
        { value: "0-1", score: 20 },
        { value: "1-5", score: 40 },
        { value: "5-10", score: 60 },
        { value: "10-15", score: 80 },
        { value: ">15", score: 100 },
      ],
      C4: [
        { value: "<=6", score: 20 },
        { value: "6-9", score: 40 },
        { value: "9-12", score: 60 },
        { value: "12-15", score: 80 },
        { value: ">15", score: 100 },
      ],
      C5: [
        { value: "null", score: 20 },
        { value: "1-2", score: 40 },
        { value: "2-3", score: 60 },
        { value: "3-4", score: 80 },
        { value: "4-5", score: 100 },
      ],
    };

    const scores = scoreKosWithSubCriteria(
      {
        price: 1500000,
        facilityCount: 8,
        fasilitasLevel: 3,
        distanceKm: 0.6,
        area: 9,
        rating: null,
      },
      customRubric
    );

    expect(scores).toEqual({ C1: 40, C2: 60, C3: 20, C4: 40, C5: 20 });
    expect(matchSubCriteriaScore(1, customRubric.C3)).toBe(20);
    expect(matchSubCriteriaScore(1.9, customRubric.C3)).toBe(40);
    expect(matchSubCriteriaScore(4000000, customRubric.C1)).toBe(100);
  });

  it("Fallback ke scorer default bila sub-kriteria kosong", () => {
    const scores = scoreKosWithSubCriteria(
      {
        price: 900000,
        facilityCount: 8,
        fasilitasLevel: 3,
        distanceKm: 0.5,
        area: 10,
        rating: 4.5,
      },
      {}
    );
    expect(scores).toEqual({ C1: 100, C2: 60, C3: 100, C4: 60, C5: 100 });
  });
});
