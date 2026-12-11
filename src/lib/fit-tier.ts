export interface FitTier {
  label: string;
  className: string;
}

export function fitTier(score: number | null | undefined): FitTier | null {
  if (score == null || Number.isNaN(score)) return null;

  if (score >= 0.85) {
    return {
      label: "Sangat cocok",
      className: "bg-skycta text-ink",
    };
  }
  if (score >= 0.7) {
    return {
      label: "Cocok",
      className: "bg-ink text-white",
    };
  }
  if (score >= 0.55) {
    return {
      label: "Menarik",
      className: "bg-white border border-hairline text-ink",
    };
  }
  return null;
}
