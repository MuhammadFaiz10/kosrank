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

interface MarkerLike {
  addTo: (m: MapLike) => MarkerLike;
  bindTooltip: (content: string, opts?: Record<string, unknown>) => MarkerLike;
  bindPopup: (content: string) => MarkerLike;
}

interface MapLike {
  fitBounds: (b: Array<[number, number]>, opts?: Record<string, unknown>) => void;
  setView: (coords: [number, number], zoom?: number) => void;
  remove: () => void;
}

interface LayerLike {
  addTo: (m: MapLike) => void;
}

interface LeafletNamespace {
  map: (el: HTMLElement, opts: Record<string, unknown>) => MapLike;
  tileLayer: (url: string, opts: Record<string, unknown>) => LayerLike;
  divIcon: (opts: Record<string, unknown>) => unknown;
  marker: (coords: [number, number], opts: Record<string, unknown>) => MarkerLike;
}

function formatJarak(m: number): string {
  if (m < 1000) return `± ${Math.round(m / 10) * 10} m`;
  return `± ${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function KosMiniMap({ center, points }: KosMiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLike | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    const initMap = (L: LeafletNamespace) => {
      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [center.lat, center.lng],
        zoom: 14,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      const safeCenterLabel = escapeHtml(center.label);
      const centerIcon = L.divIcon({
        html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <div style="background:#8E1713;color:#F5E9CE;border:2px solid #1A1512;border-radius:999px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(26,21,18,0.35);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l11 6 9-4.9V17h2V9L12 3z"/><path d="M5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z"/></svg>
          </div>
          <div style="margin-top:3px;background:#1A1512;color:#F5E9CE;font-size:10px;font-weight:700;padding:2px 7px;white-space:nowrap;border:1px solid #F5E9CE;">${safeCenterLabel}</div>
        </div>`,
        className: "",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([center.lat, center.lng], {
        icon: centerIcon,
        zIndexOffset: 1000,
      }).addTo(map);

      const bounds: Array<[number, number]> = [[center.lat, center.lng]];
      const showInlineLabel = points.length === 1;

      for (const p of points) {
        const safeName = escapeHtml(p.name);
        const safeDist = escapeHtml(formatJarak(p.distanceMeters));

        const iconHtml = showInlineLabel
          ? `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
              <div style="background:#E8C26E;color:#1A1512;border:2px solid #1A1512;border-radius:999px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(26,21,18,0.3);">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/></svg>
              </div>
              <div style="margin-top:3px;background:#F5ECD7;color:#1A1512;font-size:10px;font-weight:700;padding:2px 6px;white-space:nowrap;border:1.5px solid #1A1512;box-shadow:2px 2px 0 #1A1512;">${safeName} (${safeDist})</div>
            </div>`
          : `<div style="transform:translate(-50%,-100%);">
              <div style="background:#E8C26E;color:#1A1512;border:2px solid #1A1512;border-radius:999px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(26,21,18,0.32);">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/></svg>
              </div>
            </div>`;

        const icon = L.divIcon({
          html: iconHtml,
          className: "",
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([p.lat, p.lng], { icon }).addTo(map);
        const tooltipHtml = `<div style="font-size:11px;line-height:1.35;"><strong>${safeName}</strong><br/><span style="color:#594B3F;">${safeDist} dari ${safeCenterLabel}</span></div>`;
        marker.bindTooltip(tooltipHtml, { direction: "top", offset: [0, -24] });
        marker.bindPopup(tooltipHtml);

        bounds.push([p.lat, p.lng]);
      }

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [44, 44], maxZoom: 15 });
      } else {
        map.setView([center.lat, center.lng], 14);
      }

      mapRef.current = map;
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

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-leaflet-js="true"]'
      );
      if (existingScript) {
        const onExistingLoad = () => {
          const loadedL = (window as unknown as { L?: LeafletNamespace }).L;
          if (loadedL) initMap(loadedL);
        };
        existingScript.addEventListener("load", onExistingLoad, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.setAttribute("data-leaflet-js", "true");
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
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center, points]);

  return (
    <div className="relative z-0 isolate overflow-hidden border-[1.5px] border-ink bg-parchment h-[360px] w-full">
      <div
        ref={containerRef}
        className="w-full h-full sepia-[0.16] contrast-[1.02]"
        aria-label={`Peta lokasi sekitar ${center.label}`}
      />
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-parchment text-[12px] text-body">
          Memuat peta...
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-parchment px-4 text-center text-[12px] text-body">
          Peta tidak dapat dimuat saat ini.
        </div>
      )}
      <div className="pointer-events-none absolute bottom-2 right-2 z-[500] flex items-center gap-1.5 text-[10px] font-mono text-ink bg-paper/95 px-2.5 py-1 border border-ink">
        <MapPin className="w-3 h-3 text-crimson" aria-hidden="true" />
        <span>
          {points.length > 1
            ? `Acuan: ${center.label} · Klik/arahkan pin`
            : `Titik acuan: ${center.label}`}
        </span>
      </div>
    </div>
  );
}
