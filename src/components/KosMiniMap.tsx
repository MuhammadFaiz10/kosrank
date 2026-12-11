"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

export interface MiniMapPoint {
  name: string;
  lat: number;
  lng: number;
  distanceMeters: number;
}

interface KosMiniMapProps {
  center: { lat: number; lng: number; label: string };
  points: MiniMapPoint[];
}

interface MapLike {
  fitBounds: (b: Array<[number, number]>, opts?: Record<string, unknown>) => void;
}

interface LayerLike {
  addTo: (m: MapLike) => void;
}

interface LeafletNamespace {
  map: (el: HTMLElement, opts: Record<string, unknown>) => MapLike;
  tileLayer: (url: string, opts: Record<string, unknown>) => LayerLike;
  divIcon: (opts: Record<string, unknown>) => unknown;
  marker: (coords: [number, number], opts: Record<string, unknown>) => LayerLike;
}

const UBSI = { lat: -6.3685, lng: 106.8335 };

function formatJarak(m: number): string {
  if (m < 1000) return `± ${Math.round(m / 10) * 10} m`;
  return `± ${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

export function KosMiniMap({ center, points }: KosMiniMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      const L = (window as unknown as { L?: LeafletNamespace }).L;
      if (!L || !mapRef.current) return;
      setReady(true);

      const map = L.map(mapRef.current, {
        center: [UBSI.lat, UBSI.lng],
        zoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(map);

      const navyIcon = L.divIcon({
        html: `<div class="flex flex-col items-center"><div class="bg-dark text-white rounded-full p-2 shadow-lg border-2 border-white"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l11 6 9-4.9V17h2V9L12 3z"/><path d="M5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z"/></svg></div><div class="mt-1 bg-dark text-white text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap">${center.label}</div></div>`,
        className: "",
        iconSize: [0, 0],
        iconAnchor: [16, 24],
      });
      L.marker([center.lat, center.lng], { icon: navyIcon }).addTo(map);

      const bounds: Array<[number, number]> = [[center.lat, center.lng]];

      for (const p of points) {
        const icon = L.divIcon({
          html: `<div class="flex flex-col items-center"><div class="bg-skycta text-ink rounded-full p-1.5 shadow-md border-2 border-white"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/><circle cx="12" cy="9" r="2.5" fill="#111111"/></svg></div><div class="mt-1 bg-white text-ink text-[10px] font-semibold px-2 py-0.5 rounded-md shadow whitespace-nowrap border border-hairline">${p.name}<br/><span class="font-normal text-body">${formatJarak(p.distanceMeters)}</span></div></div>`,
          className: "",
          iconSize: [0, 0],
          iconAnchor: [12, 20],
        });
        L.marker([p.lat, p.lng], { icon }).addTo(map);
        bounds.push([p.lat, p.lng]);
      }

      map.fitBounds(bounds, { padding: [45, 45] });
    };

    document.body.appendChild(script);

    return () => {
      setReady(false);
    };
  }, [center, points]);

  return (
    <div className="relative overflow-hidden border border-hairline bg-white h-[380px]">
      <div ref={mapRef} className="w-full h-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-[12px] text-body">
          Memuat peta...
        </div>
      )}
      <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] text-body bg-white/90 px-2 py-0.5 rounded-md border border-hairline">
        <MapPin className="w-3 h-3 text-ink" />
        Titik acuan: {center.label}
      </div>
    </div>
  );
}
