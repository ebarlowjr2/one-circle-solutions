"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import type { GlobeMethods } from "react-globe.gl";
import type { ThreatNode } from "@/lib/threat-intel";

// react-globe.gl touches `window`/WebGL, so it must load client-side only.
const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
  loading: () => <GlobeFallback label="Initializing sensors…" />,
});

const GLOBE_MATERIAL = new THREE.MeshPhongMaterial({
  color: "#0b1a30",
  emissive: "#06182b",
  emissiveIntensity: 0.6,
  shininess: 4,
});

function pointColor(o: object): string {
  const n = o as ThreatNode;
  return n.source === "Feodo" ? "#ff8a3c" : "#ff3b5c";
}

function pointLabelHtml(o: object): string {
  const n = o as ThreatNode;
  return `
    <div style="background:rgba(4,8,18,0.92);border:1px solid rgba(255,90,120,0.4);border-radius:8px;padding:8px 10px;font-family:ui-sans-serif,system-ui;color:#fff;max-width:220px;box-shadow:0 8px 24px rgba(0,0,0,0.5)">
      <div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ff8097">Botnet C2</div>
      <div style="font-weight:600;margin-top:2px">${n.malware}</div>
      <div style="font-family:ui-monospace,monospace;font-size:12px;color:#9fb3c8;margin-top:4px">${n.ioc}</div>
      <div style="font-size:11px;color:#6b7f95;margin-top:4px">${n.country} · ${n.source}</div>
    </div>`;
}

function GlobeFallback({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-brand-300/70">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
        {label}
      </div>
    </div>
  );
}

export function ThreatGlobe({ nodes }: { nodes: ThreatNode[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Track container size so the canvas stays responsive.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = Math.min(Math.max(Math.round(w * 0.82), 300), 520);
      setSize({ w, h });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onReady = () => {
    const g = globeRef.current;
    if (!g) return;
    const controls = g.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;
    controls.enableZoom = false;
    g.pointOfView({ lat: 20, lng: 10, altitude: 2.4 });
  };

  // Pulse rings on a subset so motion reads without overwhelming the scene.
  const ringNodes = nodes.slice(0, 48);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full"
      style={{ height: size.h || 420 }}
      aria-hidden="true"
    >
      {size.w > 0 ? (
        <Globe
          ref={globeRef}
          width={size.w}
          height={size.h}
          onGlobeReady={onReady}
          backgroundColor="rgba(0,0,0,0)"
          globeMaterial={GLOBE_MATERIAL}
          showGraticules
          showAtmosphere
          atmosphereColor="#38c6f6"
          atmosphereAltitude={0.16}
          pointsData={nodes}
          pointLat="lat"
          pointLng="lng"
          pointColor={pointColor}
          pointAltitude={0.02}
          pointRadius={0.26}
          pointLabel={pointLabelHtml}
          ringsData={ringNodes}
          ringColor={() => (t: number) => `rgba(255,59,92,${Math.max(0, 1 - t)})`}
          ringMaxRadius={3.2}
          ringPropagationSpeed={1.6}
          ringRepeatPeriod={1500}
        />
      ) : (
        <GlobeFallback label="Initializing sensors…" />
      )}
    </div>
  );
}

export default ThreatGlobe;
