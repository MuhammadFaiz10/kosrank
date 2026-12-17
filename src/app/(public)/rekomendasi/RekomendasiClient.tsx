"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Loader2,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { KosCard } from "@/components/cards/KosCard";
import { UBSI_MARGONDA_COORDS } from "@/features/saw/scorers";
import {
  USER_WEIGHT_PRESETS,
  normalizeUserWeights,
  recalculateRecommendationsWithWeights,
  validateManualWeights,
  type WeightInputMode,
} from "@/features/saw/user-weights";
import { LocationPickerMap } from "./LocationPickerMap";
import { SawCalculationSteps } from "@/components/saw/SawCalculationSteps";
import { PublicCriteriaRubric } from "@/components/saw/PublicCriteriaRubric";
import {
  CriteriaManager,
  type CriteriaItem,
} from "@/components/saw/CriteriaManager";

export interface RecommendationCriteria {
  code: string;
  name: string;
  weight: number;
  attribute: "COST" | "BENEFIT";
}

export interface RecommendationItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  roomSize: string;
  address: string;
  campus: string;
  genderType: string;
  transit: string | null;
  rating: number | null;
  facilityCount: number;
  latitude: number;
  longitude: number;
  score: number;
  ranking: number;
  distanceMeters: number;
  image: string | null;
  saw: {
    rawScores: Record<string, number>;
    normalizedScores: Record<string, number>;
    weightedScores: Record<string, number>;
  };
}

export interface RecommendationSubCriteria {
  id: string;
  name: string;
  value: string;
  score: number;
}

export interface RecommendationsPayload {
  reference: { lat: number; lng: number };
  criteria: RecommendationCriteria[];
  extrema: Record<string, { min: number; max: number }>;
  subCriteria: Record<string, RecommendationSubCriteria[]>;
  data: RecommendationItem[];
}

interface LocationPreset {
  id: string;
  label: string;
  shortLabel: string;
  lat: number;
  lng: number;
}

const LOCATION_PRESETS: LocationPreset[] = [
  {
    id: "ubsi",
    label: "Kampus UBSI Margonda",
    shortLabel: "UBSI Margonda",
    lat: UBSI_MARGONDA_COORDS.lat,
    lng: UBSI_MARGONDA_COORDS.lng,
  },
  {
    id: "pocin",
    label: "Stasiun Pondok Cina",
    shortLabel: "Stasiun Pondok Cina",
    lat: -6.3688,
    lng: 106.8323,
  },
  {
    id: "margo",
    label: "Margo City Margonda",
    shortLabel: "Margo City",
    lat: -6.3728,
    lng: 106.8342,
  },
  {
    id: "depok-baru",
    label: "Stasiun Depok Baru",
    shortLabel: "Stasiun Depok Baru",
    lat: -6.3913,
    lng: 106.8217,
  },
  {
    id: "ui-depok",
    label: "Kampus UI Depok",
    shortLabel: "Kampus UI",
    lat: -6.3605,
    lng: 106.8272,
  },
];

type MatrixTab = "weighted" | "raw" | "normalized";

function isSameCoord(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.0001;
}

function findPresetForCoords(lat: number, lng: number): LocationPreset | null {
  return (
    LOCATION_PRESETS.find((preset) => isSameCoord(preset.lat, lat) && isSameCoord(preset.lng, lng)) ??
    null
  );
}

function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2).replace(".", ",")} km`;
  }
  return `${Math.round(meters)} m`;
}

export function RekomendasiClient({
  initialData,
  canManage,
  adminCriteria,
}: {
  initialData: RecommendationsPayload;
  canManage: boolean;
  adminCriteria: CriteriaItem[];
}) {
  const reduceMotion = useReducedMotion();

  const [payload, setPayload] = useState<RecommendationsPayload>(initialData);
  const [latInput, setLatInput] = useState<string>(initialData.reference.lat.toFixed(6));
  const [lngInput, setLngInput] = useState<string>(initialData.reference.lng.toFixed(6));
  const [customLabel, setCustomLabel] = useState<string | null>(() => {
    const matched = findPresetForCoords(initialData.reference.lat, initialData.reference.lng);
    return matched ? matched.label : "Titik Kustom";
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [coordError, setCoordError] = useState<string | null>(null);

  const [showMap, setShowMap] = useState(false);
  const [matrixTab, setMatrixTab] = useState<MatrixTab>("weighted");
  const [expandedKosId, setExpandedKosId] = useState<string | null>(null);
  const [showAllRows, setShowAllRows] = useState(false);

  // State pengaturan bobot user (Opsi A: Otomatis Slider & Opsi B: Manual Total = 1.00)
  const defaultWeightsMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of payload.criteria) {
      map[c.code] = c.weight;
    }
    return map;
  }, [payload.criteria]);

  const criteriaCodes = useMemo(
    () => payload.criteria.map((c) => c.code),
    [payload.criteria]
  );

  const [weightMode, setWeightMode] = useState<WeightInputMode>("auto");
  const [sliderValues, setSliderValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const c of initialData.criteria) {
      map[c.code] = Math.round(c.weight * 100);
    }
    return map;
  });
  const [manualInputs, setManualInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialData.criteria) {
      map[c.code] = c.weight.toFixed(2);
    }
    return map;
  });
  const [appliedManualWeights, setAppliedManualWeights] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const c of initialData.criteria) {
      map[c.code] = c.weight;
    }
    return map;
  });
  const [activePresetId, setActivePresetId] = useState<string>("default");
  const [manualAppliedNotice, setManualAppliedNotice] = useState(false);

  const autoNormalizedWeights = useMemo(
    () => normalizeUserWeights(sliderValues, criteriaCodes),
    [sliderValues, criteriaCodes]
  );

  const parsedManualWeights = useMemo(() => {
    const map: Record<string, number> = {};
    for (const code of criteriaCodes) {
      const raw = manualInputs[code];
      const num = raw === "" || raw == null ? Number.NaN : Number(raw);
      map[code] = num;
    }
    return map;
  }, [manualInputs, criteriaCodes]);

  const manualValidation = useMemo(
    () => validateManualWeights(parsedManualWeights, criteriaCodes),
    [parsedManualWeights, criteriaCodes]
  );

  const activeWeights = weightMode === "auto" ? autoNormalizedWeights : appliedManualWeights;

  const isCustomWeights = useMemo(
    () =>
      criteriaCodes.some(
        (code) => Math.abs((activeWeights[code] ?? 0) - (defaultWeightsMap[code] ?? 0)) > 0.001
      ),
    [criteriaCodes, activeWeights, defaultWeightsMap]
  );

  const hasPendingManualChanges = useMemo(() => {
    if (weightMode !== "manual" || !manualValidation.valid) return false;
    return criteriaCodes.some(
      (code) => Math.abs((parsedManualWeights[code] ?? 0) - (appliedManualWeights[code] ?? 0)) > 0.0005
    );
  }, [weightMode, manualValidation.valid, criteriaCodes, parsedManualWeights, appliedManualWeights]);

  const activeCriteria = useMemo(
    () =>
      payload.criteria.map((c) => ({
        ...c,
        weight: activeWeights[c.code] ?? c.weight,
      })),
    [payload.criteria, activeWeights]
  );

  const computedData = useMemo(
    () => recalculateRecommendationsWithWeights(payload.data, criteriaCodes, activeWeights),
    [payload.data, criteriaCodes, activeWeights]
  );

  const applyWeightValues = useCallback(
    (weights: Record<string, number>, presetId: string) => {
      const nextSliders: Record<string, number> = {};
      const nextManualStrings: Record<string, string> = {};
      const nextApplied: Record<string, number> = {};

      for (const code of criteriaCodes) {
        const w = weights[code] ?? defaultWeightsMap[code] ?? 0;
        nextSliders[code] = Math.round(w * 100);
        nextManualStrings[code] = w.toFixed(2);
        nextApplied[code] = parseFloat(w.toFixed(4));
      }

      setSliderValues(nextSliders);
      setManualInputs(nextManualStrings);
      setAppliedManualWeights(nextApplied);
      setActivePresetId(presetId);
      setManualAppliedNotice(false);
    },
    [criteriaCodes, defaultWeightsMap]
  );

  const handleSwitchWeightMode = (nextMode: WeightInputMode) => {
    if (nextMode === weightMode) return;
    if (nextMode === "manual") {
      // Sinkronkan input manual dari bobot aktif saat ini
      const syncedStrings: Record<string, string> = {};
      const syncedApplied: Record<string, number> = {};
      for (const code of criteriaCodes) {
        const w = autoNormalizedWeights[code] ?? defaultWeightsMap[code] ?? 0;
        syncedStrings[code] = w.toFixed(2);
        syncedApplied[code] = w;
      }
      setManualInputs(syncedStrings);
      setAppliedManualWeights(syncedApplied);
    } else {
      // Sinkronkan slider dari bobot manual yang sudah diterapkan
      const syncedSliders: Record<string, number> = {};
      for (const code of criteriaCodes) {
        const w = appliedManualWeights[code] ?? defaultWeightsMap[code] ?? 0;
        syncedSliders[code] = Math.round(w * 100);
      }
      setSliderValues(syncedSliders);
    }
    setManualAppliedNotice(false);
    setWeightMode(nextMode);
  };

  const handleSliderChange = (code: string, value: number) => {
    setSliderValues((prev) => ({ ...prev, [code]: value }));
    setActivePresetId("custom");
  };

  const handleManualInputChange = (code: string, value: string) => {
    setManualInputs((prev) => ({ ...prev, [code]: value }));
    setActivePresetId("custom");
    setManualAppliedNotice(false);
  };

  const handleApplyManualWeights = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualValidation.valid) return;
    const nextApplied: Record<string, number> = {};
    const nextSliders: Record<string, number> = {};
    for (const code of criteriaCodes) {
      const w = parseFloat((parsedManualWeights[code] ?? 0).toFixed(4));
      nextApplied[code] = w;
      nextSliders[code] = Math.round(w * 100);
    }
    setAppliedManualWeights(nextApplied);
    setSliderValues(nextSliders);
    setManualAppliedNotice(true);
  };

  const handleResetWeights = () => {
    applyWeightValues(defaultWeightsMap, "default");
  };

  const abortRef = useRef<AbortController | null>(null);

  const activePreset = useMemo(
    () => findPresetForCoords(payload.reference.lat, payload.reference.lng),
    [payload.reference.lat, payload.reference.lng]
  );

  const activeReferenceLabel = activePreset?.label ?? customLabel ?? "Titik Kustom";
  const activeDistanceLabel = activePreset?.shortLabel ?? "titik acuan";

  const fetchRecommendations = useCallback(
    async (targetLat: number, targetLng: number, nextLabel: string) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);
      setCoordError(null);

      try {
        const params = new URLSearchParams({
          lat: targetLat.toString(),
          lng: targetLng.toString(),
        });
        const res = await fetch(`/api/kos/recommendations?${params.toString()}`, {
          signal: controller.signal,
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Gagal menghitung ulang rekomendasi.");
        }

        setPayload((previous) => ({
          reference: json.reference,
          criteria: json.criteria,
          extrema: json.extrema,
          data: json.data,
          subCriteria: previous.subCriteria,
        }));
        setLatInput(Number(json.reference.lat).toFixed(6));
        setLngInput(Number(json.reference.lng).toFixed(6));
        setCustomLabel(nextLabel);

        const isDefault =
          isSameCoord(targetLat, UBSI_MARGONDA_COORDS.lat) &&
          isSameCoord(targetLng, UBSI_MARGONDA_COORDS.lng);
        const nextUrl = isDefault
          ? "/rekomendasi"
          : `/rekomendasi?lat=${targetLat.toFixed(6)}&lng=${targetLng.toFixed(6)}`;
        window.history.replaceState(null, "", nextUrl);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Terjadi kesalahan saat memuat rekomendasi.";
        setErrorMessage(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const handleSelectPreset = (preset: LocationPreset) => {
    setLatInput(preset.lat.toFixed(6));
    setLngInput(preset.lng.toFixed(6));
    void fetchRecommendations(preset.lat, preset.lng, preset.label);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLat = Number(latInput);
    const parsedLng = Number(lngInput);

    if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setCoordError("Latitude harus berupa angka antara -90 hingga 90.");
      return;
    }
    if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      setCoordError("Longitude harus berupa angka antara -180 hingga 180.");
      return;
    }

    const matched = findPresetForCoords(parsedLat, parsedLng);
    void fetchRecommendations(parsedLat, parsedLng, matched?.label ?? "Koordinat Kustom");
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setCoordError("Browser kamu tidak mendukung fitur geolokasi.");
      return;
    }

    setIsLocating(true);
    setCoordError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const nextLat = Number(position.coords.latitude.toFixed(6));
        const nextLng = Number(position.coords.longitude.toFixed(6));
        setLatInput(nextLat.toFixed(6));
        setLngInput(nextLng.toFixed(6));
        void fetchRecommendations(nextLat, nextLng, "Lokasi Saya (GPS)");
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setCoordError("Izin lokasi ditolak. Aktifkan izin lokasi browser atau pilih titik dari preset/peta.");
        } else {
          setCoordError("Lokasi perangkat tidak dapat dideteksi saat ini.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapSelect = useCallback(
    (nextLat: number, nextLng: number) => {
      setLatInput(nextLat.toFixed(6));
      setLngInput(nextLng.toFixed(6));
      void fetchRecommendations(nextLat, nextLng, "Titik Pilihan Peta");
    },
    [fetchRecommendations]
  );

  const handleResetDefault = () => {
    const defaultPreset = LOCATION_PRESETS[0];
    handleSelectPreset(defaultPreset);
  };

  const topCards = computedData.slice(0, 12);
  const tableRows = showAllRows ? computedData.slice(0, 30) : computedData.slice(0, 12);

  const weightSignature = criteriaCodes.map((code) => (activeWeights[code] ?? 0).toFixed(4)).join("-");

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-8 sm:py-10 lg:py-14 text-left text-ink">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b-[3px] border-ink">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-crimson font-bold">
            Rekomendasi Dinamis SAW · PiLKos
          </p>
          <h1 className="font-display font-black text-[30px] sm:text-[38px] md:text-[42px] leading-[1.1] tracking-[-0.02em] text-ink mt-2">
            Rekomendasi Untukmu
          </h1>
          <p className="text-[13.5px] text-body mt-2 max-w-3xl leading-relaxed">
            Atur titik acuan lokasi dan bobot prioritas kriteriamu sendiri (C1 sampai C5) untuk
            menghitung ulang skor serta rincian matriks metode SPK Simple Additive Weighting (SAW)
            secara langsung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <a
            href="#atur-bobot-saw"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 bg-crimson hover:bg-crimson-hover border-[1.5px] border-ink text-[13px] font-bold text-cream transition-colors focus-visible:outline-2 focus-visible:outline-ink"
          >
            <SlidersHorizontal className="w-4 h-4 text-skycta" aria-hidden="true" />
            Atur Bobot SAW
          </a>
          <a
            href="#perhitungan-saw-lengkap"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 border-[1.5px] border-ink bg-paper hover:bg-surface text-[13px] font-semibold text-ink transition-colors focus-visible:outline-2 focus-visible:outline-crimson"
          >
            <Calculator className="w-4 h-4 text-crimson" aria-hidden="true" />
            Lihat Perhitungan SAW
          </a>
        </div>
      </div>

      <nav aria-label="Bagian data SAW" className="mt-4 flex flex-wrap gap-2">
        {[
          { href: "#transparansi-saw", label: "Kriteria & Bobot" },
          { href: "#sub-kriteria-saw", label: "Sub Kriteria" },
          { href: "#perhitungan-saw-lengkap", label: "Perhitungan" },
          { href: "#hasil-akhir-saw", label: "Hasil Akhir" },
          ...(canManage
            ? [{ href: "#kelola-kriteria-pengguna", label: "Kelola Kriteria" }]
            : []),
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex items-center justify-center min-h-[40px] px-3 border border-hairline bg-white hover:border-ink text-[12px] font-semibold text-ink transition-colors focus-visible:outline-2 focus-visible:outline-crimson"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Pemilih Lokasi Referensi */}
      <section
        aria-labelledby="location-picker-heading"
        className="mt-6 bg-paper border-[1.5px] border-ink p-4 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="location-picker-heading"
              className="font-display font-semibold text-[16px] text-ink flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-skytext" aria-hidden="true" />
              Titik Acuan Lokasi
            </h2>
            <p className="text-xs text-body mt-1">
              Aktif:{" "}
              <span className="font-semibold text-ink">{activeReferenceLabel}</span>{" "}
              <span className="font-mono text-[11px] text-muted">
                ({payload.reference.lat.toFixed(4)}, {payload.reference.lng.toFixed(4)})
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={isLocating || isLoading}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 bg-white border border-hairline hover:border-ink text-[13px] font-medium text-ink transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-skycta"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin text-skytext" aria-hidden="true" />
              ) : (
                <Crosshair className="w-4 h-4 text-skytext" aria-hidden="true" />
              )}
              {isLocating ? "Mencari lokasi..." : "Gunakan Lokasi Saya"}
            </button>

            <button
              type="button"
              onClick={() => setShowMap((prev) => !prev)}
              aria-expanded={showMap}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 bg-white border border-hairline hover:border-ink text-[13px] font-medium text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-skycta"
            >
              <MapIcon className="w-4 h-4 text-ink" aria-hidden="true" />
              {showMap ? "Tutup Peta" : "Pilih di Peta"}
            </button>
          </div>
        </div>

        {/* Preset Lokasi */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-muted font-medium mb-2">
            Preset Sekitar Kampus
          </p>
          <div className="flex flex-wrap gap-2">
            {LOCATION_PRESETS.map((preset) => {
              const isSelected = activePreset?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  disabled={isLoading}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] px-3.5 text-[13px] font-medium border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-skycta ${
                    isSelected
                      ? "bg-ink text-white border-ink"
                      : "bg-white text-ink border-hairline hover:border-ink"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Koordinat Manual */}
        <form
          onSubmit={handleManualSubmit}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-3 border-t border-hairline"
        >
          <div className="sm:col-span-4">
            <label htmlFor="ref-lat" className="block text-xs font-medium text-ink mb-1">
              Latitude
            </label>
            <input
              id="ref-lat"
              type="number"
              step="any"
              value={latInput}
              onChange={(e) => setLatInput(e.target.value)}
              placeholder="-6.357529"
              className="w-full min-h-[44px] px-3 bg-white border border-hairline text-[13px] text-ink font-mono focus-visible:outline-2 focus-visible:outline-skycta"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="ref-lng" className="block text-xs font-medium text-ink mb-1">
              Longitude
            </label>
            <input
              id="ref-lng"
              type="number"
              step="any"
              value={lngInput}
              onChange={(e) => setLngInput(e.target.value)}
              placeholder="106.832860"
              className="w-full min-h-[44px] px-3 bg-white border border-hairline text-[13px] text-ink font-mono focus-visible:outline-2 focus-visible:outline-skycta"
            />
          </div>

          <div className="sm:col-span-4 flex flex-wrap sm:flex-nowrap gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 min-h-[44px] px-4 bg-crimson hover:bg-crimson-hover border-[1.5px] border-ink text-cream text-[13px] font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-ink"
            >
              {isLoading ? "Menghitung..." : "Terapkan Titik"}
            </button>
            <button
              type="button"
              onClick={handleResetDefault}
              disabled={isLoading || activePreset?.id === "ubsi"}
              aria-label="Reset koordinat ke UBSI Margonda"
              title="Reset ke UBSI Margonda"
              className="min-h-[44px] min-w-[44px] px-3 bg-white border border-hairline hover:border-ink text-ink inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-skycta"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {coordError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-white border border-destructive/40 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{coordError}</span>
          </div>
        )}

        {showMap && (
          <div className="pt-2">
            <LocationPickerMap
              lat={payload.reference.lat}
              lng={payload.reference.lng}
              label={activeReferenceLabel}
              onSelect={handleMapSelect}
            />
          </div>
        )}
      </section>

      {/* Pengaturan Bobot Kriteria SAW oleh User (Opsi A: Otomatis Slider & Opsi B: Manual Total = 1.00) */}
      {activeCriteria.length > 0 && (
        <section
          id="atur-bobot-saw"
          aria-labelledby="weight-picker-heading"
          className="mt-6 bg-paper poster-frame-sm p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-hairline">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="weight-picker-heading"
                  className="font-display font-semibold text-[16px] text-ink flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4 text-skytext" aria-hidden="true" />
                  Atur Bobot Kriteria SAW
                </h2>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 border ${
                    isCustomWeights
                      ? "bg-skycta/20 text-skytext border-skycta/40"
                      : "bg-surface text-body border-hairline"
                  }`}
                >
                  {isCustomWeights ? "Bobot Kustom Aktif" : "Bobot Default Sistem"}
                </span>
              </div>
              <p className="text-xs text-body mt-1">
                Pilih mode slider otomatis (total selalu dinormalisasi ke 100%) atau input manual
                (total wajib tepat 1.00). Perubahan hanya berlaku pada perhitunganmu saat ini.
              </p>
            </div>

            {/* Switcher Opsi A & Opsi B */}
            <div
              role="tablist"
              aria-label="Mode input bobot kriteria"
              className="inline-flex border border-hairline bg-surface p-1 self-start lg:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={weightMode === "auto"}
                onClick={() => handleSwitchWeightMode("auto")}
                className={`min-h-[38px] px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  weightMode === "auto"
                    ? "bg-ink text-white"
                    : "text-body hover:text-ink"
                }`}
              >
                Otomatis (Slider)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={weightMode === "manual"}
                onClick={() => handleSwitchWeightMode("manual")}
                className={`min-h-[38px] px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  weightMode === "manual"
                    ? "bg-ink text-white"
                    : "text-body hover:text-ink"
                }`}
              >
                Manual (Total = 1.00)
              </button>
            </div>
          </div>

          {/* Preset Cepat Prioritas */}
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.08em] text-muted font-medium">
              Preset Prioritas Cepat
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleResetWeights}
                aria-pressed={activePresetId === "default" && !isCustomWeights}
                className={`min-h-[40px] px-3.5 text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-skycta ${
                  activePresetId === "default" && !isCustomWeights
                    ? "bg-ink text-white border-ink"
                    : "bg-white text-ink border-hairline hover:border-ink"
                }`}
              >
                Default Sistem
              </button>
              {USER_WEIGHT_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyWeightValues(preset.weights, preset.id)}
                    aria-pressed={selected}
                    title={preset.description}
                    className={`min-h-[40px] px-3.5 text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-skycta ${
                      selected
                        ? "bg-ink text-white border-ink"
                        : "bg-white text-ink border-hairline hover:border-ink"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Kontrol 5 Kriteria */}
          {weightMode === "auto" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {activeCriteria.map((c) => {
                  const sliderVal = sliderValues[c.code] ?? Math.round(c.weight * 100);
                  const isCost = c.attribute === "COST";
                  const pct = Math.round(c.weight * 100);
                  return (
                    <div
                      key={c.code}
                      className="bg-surface border border-hairline p-3.5 flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-white border border-hairline text-ink">
                          {c.code}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 ${
                            isCost
                              ? "bg-ink text-white"
                              : "bg-skycta/20 text-skytext border border-skycta/40"
                          }`}
                        >
                          {c.attribute}
                        </span>
                      </div>

                      <div>
                        <label
                          htmlFor={`slider-${c.code}`}
                          className="font-display font-semibold text-[13px] text-ink block"
                        >
                          {c.name}
                        </label>
                        <p className="font-mono text-xs text-skytext font-semibold mt-0.5">
                          w = {c.weight.toFixed(2)} ({pct}%)
                        </p>
                      </div>

                      <input
                        id={`slider-${c.code}`}
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={sliderVal}
                        onChange={(e) => handleSliderChange(c.code, Number(e.target.value))}
                        aria-label={`Prioritas ${c.code} ${c.name}`}
                        className="w-full accent-ink cursor-pointer"
                      />

                      <div className="flex items-center justify-between text-[10px] text-muted font-mono">
                        <span>Skala: {sliderVal}</span>
                        <span>Default: {(defaultWeightsMap[c.code] ?? 0).toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-hairline">
                <div className="flex items-center gap-2 text-xs text-body">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>
                    Total bobot otomatis dinormalisasi ke{" "}
                    <strong className="font-mono text-ink">1.00 (100%)</strong>. Peringkat dan
                    tabel SAW langsung terhitung ulang.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetWeights}
                  disabled={!isCustomWeights}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 bg-white border border-hairline hover:border-ink text-xs font-semibold text-ink transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset Default
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApplyManualWeights} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {payload.criteria.map((c) => {
                  const inputStr = manualInputs[c.code] ?? c.weight.toFixed(2);
                  const numericVal = parsedManualWeights[c.code];
                  const isCost = c.attribute === "COST";
                  const pctLabel =
                    Number.isFinite(numericVal) && numericVal >= 0
                      ? `${Math.round(numericVal * 100)}%`
                      : "-";
                  return (
                    <div
                      key={c.code}
                      className="bg-surface border border-hairline p-3.5 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-white border border-hairline text-ink">
                          {c.code}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 ${
                            isCost
                              ? "bg-ink text-white"
                              : "bg-skycta/20 text-skytext border border-skycta/40"
                          }`}
                        >
                          {c.attribute}
                        </span>
                      </div>

                      <label
                        htmlFor={`manual-${c.code}`}
                        className="font-display font-semibold text-[13px] text-ink"
                      >
                        {c.name}
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          id={`manual-${c.code}`}
                          type="number"
                          min={0}
                          max={1}
                          step={0.01}
                          value={inputStr}
                          onChange={(e) => handleManualInputChange(c.code, e.target.value)}
                          aria-label={`Bobot manual ${c.code} ${c.name}`}
                          className="w-full min-h-[40px] px-3 bg-white border border-hairline text-sm font-mono font-semibold text-ink focus-visible:outline-2 focus-visible:outline-skycta"
                        />
                        <span className="font-mono text-xs text-muted w-10 text-right shrink-0">
                          {pctLabel}
                        </span>
                      </div>

                      <p className="text-[10px] text-muted font-mono">
                        Aktif: {(appliedManualWeights[c.code] ?? c.weight).toFixed(2)} · Default:{" "}
                        {(defaultWeightsMap[c.code] ?? c.weight).toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-hairline">
                <div className="text-xs">
                  <p className="font-semibold text-ink">
                    Total Bobot Input:{" "}
                    <span
                      className={`font-mono ${
                        manualValidation.valid ? "text-emerald-700" : "text-destructive"
                      }`}
                    >
                      {manualValidation.total.toFixed(2)} ({Math.round(manualValidation.total * 100)}%)
                    </span>
                  </p>
                  {manualValidation.error ? (
                    <p role="alert" className="text-destructive mt-0.5">
                      {manualValidation.error}
                    </p>
                  ) : manualAppliedNotice && !hasPendingManualChanges ? (
                    <p className="text-emerald-700 mt-0.5">
                      Bobot manual berhasil diterapkan ke peringkat dan tabel perhitungan SAW.
                    </p>
                  ) : hasPendingManualChanges ? (
                    <p className="text-skytext mt-0.5">
                      Total bobot valid. Klik Hitung Rekomendasi untuk memperbarui peringkat.
                    </p>
                  ) : (
                    <p className="text-body mt-0.5">
                      Total bobot tepat 1.00 (100%) dan siap dihitung.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetWeights}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 bg-white border border-hairline hover:border-ink text-xs font-semibold text-ink transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset Default
                  </button>
                  <button
                    type="submit"
                    disabled={!manualValidation.valid}
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 bg-crimson hover:bg-crimson-hover border-[1.5px] border-ink text-cream text-xs font-bold transition-colors cursor-pointer disabled:bg-surface disabled:text-muted disabled:border-hairline disabled:cursor-not-allowed"
                  >
                    <Calculator className="w-4 h-4" aria-hidden="true" />
                    Hitung Rekomendasi
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Error State API */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 bg-white border border-destructive/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-display font-semibold text-sm text-ink">
                Gagal memuat peringkat rekomendasi
              </p>
              <p className="text-xs text-body mt-0.5">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void fetchRecommendations(
                payload.reference.lat,
                payload.reference.lng,
                activeReferenceLabel
              )
            }
            className="min-h-[44px] px-4 bg-ink text-white text-xs font-semibold cursor-pointer hover:bg-ink/90 transition-colors flex-shrink-0 focus-visible:outline-2 focus-visible:outline-skycta"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Indicator + Grid Hasil */}
      <section aria-labelledby="hasil-rekomendasi-heading" className="mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2
              id="hasil-rekomendasi-heading"
              className="font-display font-semibold text-[18px] text-ink"
            >
              12 Kos Terbaik dari {activeReferenceLabel}
            </h2>
            <p className="text-xs text-body mt-0.5">
              Menampilkan {topCards.length} dari {computedData.length} kos aktif yang diurutkan
              berdasarkan nilai akhir SAW tertinggi ({isCustomWeights ? "bobot pilihanmu" : "bobot default"}).
            </p>
          </div>
          {isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-skytext">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Menghitung ulang peringkat SAW...
            </span>
          )}
        </div>

        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Memuat daftar rekomendasi kos"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-hairline overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-surface" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-surface" />
                  <div className="h-4 w-3/4 bg-surface" />
                  <div className="h-3 w-1/2 bg-surface" />
                  <div className="pt-3 border-t border-hairline flex justify-between">
                    <div className="h-5 w-20 bg-surface" />
                    <div className="h-5 w-24 bg-surface" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : topCards.length > 0 ? (
          <motion.div
            key={`${payload.reference.lat.toFixed(4)}-${payload.reference.lng.toFixed(4)}-${weightSignature}`}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7"
          >
            {topCards.map((item) => (
              <div key={item.id} className="relative flex flex-col">
                <div className="flex items-center justify-between bg-surface border border-b-0 border-hairline px-3.5 py-2 text-xs">
                  <span className="font-semibold text-ink">Peringkat #{item.ranking}</span>
                  <span className="font-mono text-[11px] text-body">
                    Skor SAW: <strong className="text-ink">{item.score.toFixed(4)}</strong>
                  </span>
                </div>
                <div className="flex-1">
                  <KosCard
                    kos={{
                      id: item.id,
                      name: item.name,
                      slug: item.slug,
                      price: item.price,
                      roomSize: item.roomSize,
                      address: item.address,
                      genderType: item.genderType,
                      campus: item.campus,
                      rating: item.rating,
                      image: item.image,
                    }}
                    dynamicScore={item.score}
                    distanceMeters={item.distanceMeters}
                    distanceReferenceLabel={activeDistanceLabel}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-surface border border-hairline text-body">
            <Compass className="w-12 h-12 mb-3 opacity-30" aria-hidden="true" />
            <p className="font-display font-semibold text-[14px] text-ink">
              Rekomendasi belum tersedia
            </p>
            <p className="text-xs mt-1 text-center max-w-md px-4">
              Katalog kos aktif masih kosong atau data kriteria belum tersedia.
            </p>
          </div>
        )}
      </section>

      {/* Transparansi Perhitungan SAW Publik */}
      <section
        id="transparansi-saw"
        aria-labelledby="saw-transparency-heading"
        className="mt-12 pt-10 border-t border-hairline space-y-6 scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-muted font-medium">
              Transparansi Metode SPK SAW
            </p>
            <h2
              id="saw-transparency-heading"
              className="font-display font-medium text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-ink mt-1.5"
            >
              Bagaimana Peringkat Dihitung
            </h2>
            <p className="text-[13.5px] text-body mt-1.5 max-w-3xl leading-relaxed">
              Setiap kos dinilai berdasarkan 5 kriteria (C1 sampai C5), dinormalisasi sesuai sifat
              kriteria (Cost atau Benefit), lalu dikalikan bobot masing-masing untuk menghasilkan
              nilai akhir V.
            </p>
          </div>
        </div>

        {/* Kartu Kriteria & Bobot Aktif */}
        {activeCriteria.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {activeCriteria.map((c) => {
              const ext = payload.extrema[c.code];
              const isCost = c.attribute === "COST";
              return (
                <div key={c.code} className="bg-white border border-hairline p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-surface border border-hairline text-ink">
                      {c.code}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 ${
                        isCost
                          ? "bg-ink text-white"
                          : "bg-skycta/20 text-skytext border border-skycta/40"
                      }`}
                    >
                      {c.attribute}
                    </span>
                  </div>
                  <p className="font-display font-semibold text-sm text-ink">{c.name}</p>
                  <div className="mt-auto pt-2 border-t border-hairline flex items-baseline justify-between text-xs">
                    <span className="text-body">Bobot (w)</span>
                    <span className="font-mono font-semibold text-ink">
                      {c.weight.toFixed(2)} ({Math.round(c.weight * 100)}%)
                    </span>
                  </div>
                  {ext && (
                    <p className="text-[11px] text-muted font-mono">
                      {isCost ? `min = ${ext.min}` : `max = ${ext.max}`} (rentang {ext.min}..{ext.max})
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Rumus Ringkas */}
        <div className="bg-surface border border-hairline p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-body">
          <div>
            <p className="font-semibold text-ink">1. Normalisasi COST (C1, C3)</p>
            <p className="font-mono text-[11px] text-ink mt-1">r_ij = min(x_j) / x_ij</p>
            <p className="mt-1">
              Nilai lebih kecil lebih diutamakan (atau jarak ke {activeDistanceLabel} lebih dekat).
            </p>
          </div>
          <div>
            <p className="font-semibold text-ink">2. Normalisasi BENEFIT (C2, C4, C5)</p>
            <p className="font-mono text-[11px] text-ink mt-1">r_ij = x_ij / max(x_j)</p>
            <p className="mt-1">Semakin tinggi skor fasilitas, luas kamar, dan rating, semakin tinggi nilainya.</p>
          </div>
          <div>
            <p className="font-semibold text-ink">3. Nilai Preferensi Akhir (V_i)</p>
            <p className="font-mono text-[11px] text-ink mt-1">V_i = Σ (w_j × r_ij)</p>
            <p className="mt-1">
              Total penjumlahan kontribusi terbobot. Nilai mendekati 1.0000 berarti paling unggul.
            </p>
          </div>
        </div>

        <span id="hasil-akhir-saw" className="block scroll-mt-24" aria-hidden="true" />

        {/* Tab Switcher Tabel Matriks */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div role="tablist" aria-label="Tampilan matriks SAW" className="flex flex-wrap gap-2">
            {(
              [
                { id: "weighted", label: "Kontribusi Terbobot (w × r)" },
                { id: "raw", label: "Skor Rubrik (x_ij)" },
                { id: "normalized", label: "Normalisasi (r_ij)" },
              ] as const
            ).map((tab) => {
              const active = matrixTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setMatrixTab(tab.id)}
                  className={`min-h-[44px] px-4 text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-skycta ${
                    active
                      ? "bg-ink text-white border-ink"
                      : "bg-white text-ink border-hairline hover:border-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {computedData.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="min-h-[44px] px-4 bg-white border border-hairline hover:border-ink text-xs font-medium text-ink cursor-pointer transition-colors self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-skycta"
            >
              {showAllRows ? "Tampilkan 12 Teratas" : `Tampilkan 30 Teratas (${computedData.length} total)`}
            </button>
          )}
        </div>

        {/* Tabel Rincian SAW */}
        {isLoading ? (
          <div className="bg-white border border-hairline p-6 space-y-3 animate-pulse">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-8 bg-surface w-full" />
            ))}
          </div>
        ) : tableRows.length === 0 ? (
          <div className="bg-surface border border-hairline p-8 text-center text-xs text-body">
            Belum ada data perhitungan SAW untuk ditampilkan.
          </div>
        ) : (
          <div className="bg-white border border-hairline overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-surface border-b border-hairline text-[11px] uppercase tracking-[0.06em] text-body">
                  <th className="py-3 px-4 font-semibold">Rank</th>
                  <th className="py-3 px-4 font-semibold">Nama Kos</th>
                  <th className="py-3 px-4 font-semibold text-right">Jarak</th>
                  {activeCriteria.map((c) => (
                    <th key={c.code} className="py-3 px-3 font-semibold text-right">
                      {c.code}
                      <span className="block text-[10px] font-normal text-muted normal-case">
                        {matrixTab === "weighted"
                          ? `w=${c.weight.toFixed(2)}`
                          : matrixTab === "raw"
                            ? c.attribute
                            : `r_${c.code.slice(1)}`}
                      </span>
                    </th>
                  ))}
                  <th className="py-3 px-4 font-semibold text-right">Nilai Akhir (V)</th>
                  <th className="py-3 px-4 font-semibold text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px]">
                {tableRows.map((item) => {
                  const isExpanded = expandedKosId === item.id;
                  return (
                    <Fragment key={item.id}>
                      <tr className="hover:bg-surface/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-ink">
                          #{item.ranking}
                        </td>
                        <td className="py-3 px-4">
                          <Link
                            href={`/kos/${item.slug}`}
                            className="font-medium text-ink hover:text-skytext underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-skycta"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[11px] text-muted">
                            Rp{item.price.toLocaleString("id-ID")}/bln · {item.facilityCount} fasilitas
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-body whitespace-nowrap">
                          {formatDistance(item.distanceMeters)}
                        </td>
                        {activeCriteria.map((c) => {
                          const value =
                            matrixTab === "weighted"
                              ? (item.saw.weightedScores[c.code] ?? 0).toFixed(4)
                              : matrixTab === "raw"
                                ? String(item.saw.rawScores[c.code] ?? 0)
                                : (item.saw.normalizedScores[c.code] ?? 0).toFixed(4);
                          return (
                            <td
                              key={c.code}
                              className="py-3 px-3 text-right font-mono text-xs text-ink"
                            >
                              {value}
                            </td>
                          );
                        })}
                        <td className="py-3 px-4 text-right font-mono font-semibold text-ink">
                          {item.score.toFixed(4)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedKosId((prev) => (prev === item.id ? null : item.id))
                            }
                            aria-expanded={isExpanded}
                            aria-label={`Rincian perhitungan ${item.name}`}
                            className="inline-flex items-center justify-center min-h-[36px] px-2.5 border border-hairline bg-white hover:border-ink text-xs font-medium text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-skycta"
                          >
                            {isExpanded ? (
                              <>
                                Tutup
                                <ChevronUp className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
                              </>
                            ) : (
                              <>
                                Rumus
                                <ChevronDown className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-surface/80">
                          <td colSpan={activeCriteria.length + 5} className="px-4 py-4">
                            <div className="space-y-2 text-xs">
                              <p className="font-semibold text-ink">
                                Rincian Perhitungan {item.name}:
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                                {activeCriteria.map((c) => {
                                  const raw = item.saw.rawScores[c.code] ?? 0;
                                  const norm = item.saw.normalizedScores[c.code] ?? 0;
                                  const weighted = item.saw.weightedScores[c.code] ?? 0;
                                  return (
                                    <div
                                      key={c.code}
                                      className="bg-white border border-hairline p-2.5 font-mono text-[11px]"
                                    >
                                      <p className="font-sans font-semibold text-ink">
                                        {c.code} ({c.name})
                                      </p>
                                      <p className="text-body mt-1">
                                        x = {raw} | r = {norm.toFixed(4)}
                                      </p>
                                      <p className="text-skytext font-semibold mt-0.5">
                                        {c.weight.toFixed(2)} × {norm.toFixed(4)} = {weighted.toFixed(4)}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                              <p className="font-mono text-[11px] text-ink pt-1">
                                V ={" "}
                                {activeCriteria
                                  .map(
                                    (c) =>
                                      `(${c.weight.toFixed(2)} × ${(item.saw.normalizedScores[c.code] ?? 0).toFixed(4)})`
                                  )
                                  .join(" + ")}{" "}
                                = <strong>{item.score.toFixed(4)}</strong>
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PublicCriteriaRubric
        criteria={activeCriteria}
        subCriteria={payload.subCriteria}
      />

      {canManage && <CriteriaManager criteria={adminCriteria} />}

      <SawCalculationSteps
        criteria={activeCriteria}
        rows={computedData.map((item) => ({
          id: item.id,
          name: item.name,
          ranking: item.ranking,
          score: item.score,
          rawScores: item.saw.rawScores,
          normalizedScores: item.saw.normalizedScores,
          weightedScores: item.saw.weightedScores,
        }))}
      />

      {/* Banner Eksplorasi Lanjutan */}
      <div className="mt-10 bg-paper border-2 border-ink p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13px] text-body leading-relaxed max-w-xl">
          Ingin menyaring kos berdasarkan batas harga maksimal, area spesifik, atau tipe putra/putri?
        </p>
        <Link
          href="/explore"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 bg-crimson hover:bg-crimson-hover border-[1.5px] border-ink text-cream text-[13px] font-bold transition-colors flex-shrink-0 focus-visible:outline-2 focus-visible:outline-ink"
        >
          Buka Cari Kos
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
