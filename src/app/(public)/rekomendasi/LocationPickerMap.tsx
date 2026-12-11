"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  label: string;
  onSelect: (lat: number, lng: number) => void;
}

interface LeafletEvent {
  latlng: { lat: number; lng: number };
}

interface LeafletMarker {
  addTo: (m: LeafletMap) => LeafletMarker;
  setLatLng: (coords: [number, number]) => void;
}

interface LeafletMap {
  setView: (coords: [number, number], zoom?: number) => void;
  on: (event: string, handler: (e: LeafletEvent) => void) => void;
  remove: () => void;
}

interface LeafletLayer {
  addTo: (m: LeafletMap) => void;
}

interface LeafletNamespace {
  map: (el: HTMLElement, opts: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => LeafletLayer;
  divIcon: (opts: Record<string, unknown>) => unknown;
  marker: (coords: [number, number], opts: Record<string, unknown>) => LeafletMarker;
}

export function LocationPickerMap({ lat, lng, label, onSelect }: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    const initMap = (L: LeafletNamespace) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 14,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(map);

      const pinIcon = L.divIcon({
        html: `<div style="display:flex;flex-direction:column;align-items:center;"><div style="background:#111111;color:#FFFFFF;padding:6px;border:2px solid #42B4FF;box-shadow:0 2px 8px rgba(0,0,0,0.25);"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div></div>`,
        className: "",
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      const marker = L.marker([lat, lng], { icon: pinIcon }).addTo(map);

      map.on("click", (e: LeafletEvent) => {
        const nextLat = Number(e.latlng.lat.toFixed(6));
        const nextLng = Number(e.latlng.lng.toFixed(6));
        marker.setLatLng([nextLat, nextLng]);
        onSelectRef.current(nextLat, nextLng);
      });

      mapRef.current = map;
      markerRef.current = marker;
      setStatus("ready");
    };

    const win = window as unknown as { L?: LeafletNamespace };
    if (win.L) {
      initMap(win.L);
    } else {
      const existingCss = document.querySelector('link[data-leaflet-css="true"]');
      if (!existingCss) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.setAttribute("data-leaflet-css", "true");
        document.head.appendChild(link);
      }

      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => {
        const loadedL = (window as unknown as { L?: LeafletNamespace }).L;
        if (loadedL) {
          initMap(loadedL);
        } else if (!cancelled) {
          setStatus("error");
        }
      };
      script.onerror = () => {
        if (!cancelled) setStatus("error");
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // Init sekali; sinkronisasi lat/lng dilakukan di effect terpisah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng]);
    }
  }, [lat, lng]);

  return (
    <div className="relative w-full h-[260px] sm:h-[300px] bg-surface border border-hairline overflow-hidden">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label={`Peta pemilih titik acuan lokasi: ${label}`}
      />
      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface text-body text-xs gap-2">
          <MapPin className="w-5 h-5 text-skytext animate-pulse" aria-hidden="true" />
          <span>Memuat peta interaktif...</span>
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface text-body text-xs text-center px-4 gap-1">
          <MapPin className="w-5 h-5 text-muted" aria-hidden="true" />
          <p className="font-medium text-ink">Peta tidak dapat dimuat saat ini.</p>
          <p>Gunakan tombol preset atau input koordinat di atas untuk memilih titik acuan.</p>
        </div>
      )}
      {status === "ready" && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] bg-white/95 border border-hairline px-3 py-1.5 text-[11px] text-ink font-medium">
          Klik di mana saja pada peta untuk memindahkan titik acuan ({lat.toFixed(4)}, {lng.toFixed(4)})
        </div>
      )}
    </div>
  );
}
