"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STATUS_LABELS } from "@/lib/format";
import { ReportStatus } from "@/lib/types";

export interface MapMarkerPoint {
  id: string;
  tracking_code?: string;
  title: string;
  subtitle?: string;
  status?: ReportStatus;
  latitude: number;
  longitude: number;
  href?: string;
}

const STATUS_COLORS: Record<string, string> = {
  submitted: "#4F6259",
  under_review: "#8F5106",
  verified: "#145C43",
  forwarded_to_authority: "#185D7A",
  in_progress: "#D6EE30",
  resolved: "#112822",
  rejected: "#B82D2D",
};

function createPinIcon(color: string, isPicker = false) {
  const size = isPicker ? 26 : 20;
  return L.divIcon({
    className: "civora-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2.5px solid #0A0F0D;box-shadow:2px 2px 0px #0A0F0D;"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function isSafeHref(href: string): boolean {
  return href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
}

function buildSafePopupElement(m: MapMarkerPoint, color: string, statusText: string): HTMLElement {
  const root = document.createElement("div");
  root.style.minWidth = "190px";
  root.style.fontFamily = "Inter, system-ui, sans-serif";

  if (m.tracking_code) {
    const codeEl = document.createElement("div");
    codeEl.style.fontSize = "11px";
    codeEl.style.fontWeight = "700";
    codeEl.style.color = "#1F6F54";
    codeEl.style.letterSpacing = "0.03em";
    codeEl.textContent = m.tracking_code;
    root.appendChild(codeEl);
  }

  const titleEl = document.createElement("div");
  titleEl.style.fontSize = "13px";
  titleEl.style.fontWeight = "700";
  titleEl.style.color = "#1C2B24";
  titleEl.style.margin = "3px 0 4px";
  titleEl.textContent = m.title;
  root.appendChild(titleEl);

  if (m.subtitle) {
    const subEl = document.createElement("div");
    subEl.style.fontSize = "12px";
    subEl.style.color = "#43544B";
    subEl.style.marginBottom = "4px";
    subEl.textContent = m.subtitle;
    root.appendChild(subEl);
  }

  if (statusText) {
    const stEl = document.createElement("div");
    stEl.style.fontSize = "11px";
    stEl.style.fontWeight = "600";
    stEl.style.color = color === "#F28C38" ? "#9A4F0C" : color;
    stEl.textContent = statusText;
    root.appendChild(stEl);
  }

  if (m.href && isSafeHref(m.href)) {
    const linkEl = document.createElement("a");
    linkEl.href = m.href;
    linkEl.style.display = "inline-block";
    linkEl.style.marginTop = "8px";
    linkEl.style.fontSize = "12px";
    linkEl.style.fontWeight = "600";
    linkEl.style.color = "#1C2B24";
    linkEl.style.textDecoration = "underline";
    linkEl.textContent = "Lihat detail laporan";
    root.appendChild(linkEl);
  }

  return root;
}

export default function CivicMapInner({
  markers = [],
  center = [-7.025, 110.435],
  zoom = 12,
  heightClass = "h-[380px]",
  pickerMode = false,
  selectedPos,
  onPickLocation,
  onMarkerClick,
}: {
  markers?: MapMarkerPoint[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  pickerMode?: boolean;
  selectedPos?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  onMarkerClick?: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    if (pickerMode && onPickLocation) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onPickLocation(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      pickerMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markers.forEach((m) => {
      const color = (m.status && STATUS_COLORS[m.status]) || "#1F6F54";
      const marker = L.marker([m.latitude, m.longitude], {
        icon: createPinIcon(color),
      });
      const statusText = m.status ? STATUS_LABELS[m.status] : "";
      marker.bindPopup(buildSafePopupElement(m, color, statusText));
      if (onMarkerClick) {
        marker.on("click", () => onMarkerClick(m.id));
      }
      marker.addTo(layer);
    });
  }, [markers, onMarkerClick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickerMode || !selectedPos) return;
    if (pickerMarkerRef.current) {
      pickerMarkerRef.current.setLatLng([selectedPos.lat, selectedPos.lng]);
    } else {
      pickerMarkerRef.current = L.marker([selectedPos.lat, selectedPos.lng], {
        icon: createPinIcon("#1F6F54", true),
      }).addTo(map);
    }
    map.panTo([selectedPos.lat, selectedPos.lng], { animate: true });
  }, [pickerMode, selectedPos]);

  return (
    <div
      ref={containerRef}
      aria-label={pickerMode ? "Peta pemilih koordinat laporan" : "Peta sebaran laporan warga"}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border-2 border-[#0A0F0D] bg-[#EAF0E7]`}
    />
  );
}
