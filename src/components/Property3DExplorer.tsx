"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ArrowUpRight,
  BedDouble,
  Compass,
  Crown,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  UtensilsCrossed,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { TapServeOrder } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";

type TourTabId = "dining" | "exterior" | "suite" | "lawn";

interface PhotoHotspot {
  id: string;
  unitCode?: string; // "T1".."T15" or "R101".."R104"
  kind: "table" | "room" | "feature";
  label: string;
  subtitle: string;
  detail: string;
  theta: number; // horizontal degrees (-180..180)
  phi: number;   // polar degrees (45..130, 90 = horizon)
  priceOrSeats: string;
  href: string;
}

const TOUR_TABS: {
  id: TourTabId;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  defaultHotspotId: string;
  hotspots: PhotoHotspot[];
}[] = [
  {
    id: "dining",
    label: "Courtyard Dining (Tables)",
    title: "Courtyard Fine-Dining Restaurant & Poolside (T1–T15)",
    subtitle: "Drag 360° across the real courtyard dining hall & tap any live Table pin",
    image: "/images/dining-360.jpg",
    defaultHotspotId: "T3",
    hotspots: [
      { id: "T1", unitCode: "T1", kind: "table", label: "Table T1", subtitle: "Courtyard Couple Alcove", detail: "Candlelit marble table with gold TapServe QR standee.", theta: -28, phi: 96, priceOrSeats: "2 Seats", href: "/customer?table=T1" },
      { id: "T2", unitCode: "T2", kind: "table", label: "Table T2", subtitle: "Archway Two-Seater", detail: "Intimate sandstone colonnade dining spot.", theta: -54, phi: 94, priceOrSeats: "2 Seats", href: "/customer?table=T2" },
      { id: "T3", unitCode: "T3", kind: "table", label: "Table T3", subtitle: "Prime Center Courtyard", detail: "Heart of the courtyard near live tandoor & QR standee.", theta: 0, phi: 96, priceOrSeats: "4 Seats", href: "/customer?table=T3" },
      { id: "T4", unitCode: "T4", kind: "table", label: "Table T4", subtitle: "Royal Salon Four-Seater", detail: "Plush seating beneath warm brass pendant lanterns.", theta: 28, phi: 95, priceOrSeats: "4 Seats", href: "/customer?table=T4" },
      { id: "T5", unitCode: "T5", kind: "table", label: "Table T5", subtitle: "Jharokha Arch Table", detail: "Framed by carved Rajputana sandstone arches.", theta: 56, phi: 94, priceOrSeats: "4 Seats", href: "/customer?table=T5" },
      { id: "T6", unitCode: "T6", kind: "table", label: "Table T6", subtitle: "Poolside Cabana Edge", detail: "Twilight breeze beside the infinity reflection pool.", theta: -84, phi: 95, priceOrSeats: "2 Seats", href: "/customer?table=T6" },
      { id: "T7", unitCode: "T7", kind: "table", label: "Table T7", subtitle: "Poolside Family Table", detail: "Ideal for family starters & mocktail platters.", theta: -112, phi: 93, priceOrSeats: "4 Seats", href: "/customer?table=T7" },
      { id: "T8", unitCode: "T8", kind: "table", label: "Table T8", subtitle: "VIP Majlis Booth", detail: "Midnight-navy velvet semicircular booth for 8 guests.", theta: 86, phi: 92, priceOrSeats: "8 Seats", href: "/customer?table=T8" },
      { id: "T9", unitCode: "T9", kind: "table", label: "Table T9", subtitle: "Lantern Terrace Table", detail: "Elevated terrace view across the heritage garden.", theta: 115, phi: 94, priceOrSeats: "4 Seats", href: "/customer?table=T9" },
      { id: "T10", unitCode: "T10", kind: "table", label: "Table T10", subtitle: "Garden Pavilion Table", detail: "Surrounded by jasmine planters & warm uplighting.", theta: 144, phi: 95, priceOrSeats: "4 Seats", href: "/customer?table=T10" },
      { id: "T11", unitCode: "T11", kind: "table", label: "Table T11", subtitle: "Lawn Gazebo Dining", detail: "Open-air gazebo seating for evening grill dinners.", theta: -140, phi: 94, priceOrSeats: "4 Seats", href: "/customer?table=T11" },
      { id: "T12", unitCode: "T12", kind: "table", label: "Table T12", subtitle: "Starlight Couple Table", detail: "Quiet lantern-lit corner under string lights.", theta: -165, phi: 95, priceOrSeats: "2 Seats", href: "/customer?table=T12" },
      { id: "T13", unitCode: "T13", kind: "table", label: "Table T13", subtitle: "Chef's Table Alcove", detail: "Direct service from the royal kitchen pass.", theta: 168, phi: 94, priceOrSeats: "6 Seats", href: "/customer?table=T13" },
      { id: "T14", unitCode: "T14", kind: "table", label: "Table T14", subtitle: "Courtyard Celebration", detail: "Spacious six-seater for birthdays & anniversaries.", theta: -16, phi: 88, priceOrSeats: "6 Seats", href: "/customer?table=T14" },
      { id: "T15", unitCode: "T15", kind: "table", label: "Table T15", subtitle: "Grand Royal Booth", detail: "Private VIP dining enclave with dedicated steward.", theta: 16, phi: 88, priceOrSeats: "8 Seats", href: "/customer?table=T15" },
    ],
  },
  {
    id: "exterior",
    label: "Palace Exterior",
    title: "The Grand Barso — Heritage Sandstone Facade & Domes",
    subtitle: "NH-21, Agra-Jaipur Road, Bharatpur • 2–3 km from Keoladeo National Park",
    image: "/images/palace-hero.jpg",
    defaultHotspotId: "EXT-DOME",
    hotspots: [
      { id: "EXT-DOME", kind: "feature", label: "Sandstone Domes & Chhatris", subtitle: "Royal Bharatpur Architecture", detail: "Hand-carved golden sandstone domes & reflection lakefront at twilight.", theta: 0, phi: 86, priceOrSeats: "Heritage Icon", href: "/rooms" },
      { id: "EXT-PARK", kind: "feature", label: "Keoladeo Park (2–3 km)", subtitle: "UNESCO Bird Sanctuary", detail: "Just 5 minutes away—book sunrise heritage rickshaw or hotel cab directly.", theta: 68, phi: 90, priceOrSeats: "5 Min Drive", href: "/customer?table=T1" },
      { id: "EXT-DIRECT", kind: "feature", label: "Zero-OTA Direct Reception", subtitle: "Save 22% vs Booking.com / MMT", detail: "Instant booking & automated PDF invoice with 5% TapServe privilege.", theta: -72, phi: 92, priceOrSeats: "0% Fee", href: "/customer?room=R101" },
    ],
  },
  {
    id: "suite",
    label: "Jharokha@Rani Mahal Suite",
    title: "32+ Luxury Heritage Suites (R101–R132)",
    subtitle: "Inspect Jharokha@Rani Mahal, King & Double Garden View Suites in 360°",
    image: "/images/suite-360.jpg",
    defaultHotspotId: "R101",
    hotspots: [
      { id: "R101", unitCode: "R101", kind: "room", label: "Room R101 • Jharokha@Rani Mahal", subtitle: "Signature Couple Suite", detail: "Velvet four-poster canopy, sunken marble bath & 24x7 TapServe dining.", theta: 2, phi: 89, priceOrSeats: "₹22,500/nt", href: "/customer?room=R101" },
      { id: "R102", unitCode: "R102", kind: "room", label: "Room R102 • King Garden Suite", subtitle: "Garden View Heritage Room", detail: "Hand-carved teak king bed overlooking manicured palace lawns.", theta: -74, phi: 91, priceOrSeats: "₹14,500/nt", href: "/customer?room=R102" },
      { id: "R103", unitCode: "R103", kind: "room", label: "Room R103 • Double Garden Suite", subtitle: "Twin / Family Wing", detail: "Spacious double beds with private sandstone sit-out balcony.", theta: 88, phi: 90, priceOrSeats: "₹16,500/nt", href: "/customer?room=R103" },
      { id: "R104", unitCode: "R104", kind: "room", label: "Room R104 • Royal Bath Suite", subtitle: "Sunken Marble & Brass Tub", detail: "Private candlelit soaking alcove & instant QR butler service.", theta: -152, phi: 92, priceOrSeats: "₹26,000/nt", href: "/customer?room=R104" },
    ],
  },
  {
    id: "lawn",
    label: "Wedding Lawn (650/1000)",
    title: "Grand Wedding Lawn & Banquet (650 Seating / 1000 Floating)",
    subtitle: "Walk the illuminated palace lawn, glass cocktail gazebo & stage in 360°",
    image: "/images/lawn-360.jpg",
    defaultHotspotId: "LAWN-GAZEBO",
    hotspots: [
      { id: "LAWN-GAZEBO", kind: "feature", label: "Glass & Gold Cocktail Gazebo", subtitle: "1000 Floating Lawn Format", detail: "Central illuminated bar gazebo under fairy lights for grand receptions.", theta: 6, phi: 88, priceOrSeats: "1000 Guests", href: "/banquets" },
      { id: "LAWN-SEAT", kind: "feature", label: "650 Seating Banquet Setup", subtitle: "Royal Darbar & Lawn", detail: "Pillarless chandelier hall + manicured lawn with bespoke mandap.", theta: -85, phi: 93, priceOrSeats: "650 Seated", href: "/banquets" },
      { id: "LAWN-QUOTE", kind: "feature", label: "Live Wedding Quote Calculator", subtitle: "Zero-OTA Event Inquiry", detail: "Calculate Silver, Gold & Royal Platinum per-plate packages in 10 seconds.", theta: 108, phi: 88, priceOrSeats: "Instant Quote", href: "/customer" },
    ],
  },
];

function sphericalToCartesian(thetaDeg: number, phiDeg: number, radius: number) {
  const phi = THREE.MathUtils.degToRad(phiDeg);
  const theta = THREE.MathUtils.degToRad(thetaDeg);
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
    -radius * Math.sin(phi) * Math.cos(theta)
  );
}

function buildSeamlessPanorama(
  src: string,
  onReady: (tex: THREE.CanvasTexture) => void
) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const W = 2048;
    const H = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, W, H);

    // Smooth 5% edge crossfade so 360° wrap is seamless
    const seamW = Math.floor(W * 0.05);
    const temp = document.createElement("canvas");
    temp.width = seamW;
    temp.height = H;
    const tctx = temp.getContext("2d");
    if (tctx) {
      tctx.drawImage(canvas, 0, 0, seamW, H, 0, 0, seamW, H);
      for (let x = 0; x < seamW; x++) {
        ctx.save();
        ctx.globalAlpha = (1 - x / seamW) * 0.5;
        ctx.drawImage(canvas, W - seamW + x, 0, 1, H, x, 0, 1, H);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = (x / seamW) * 0.5;
        ctx.drawImage(temp, x, 0, 1, H, W - seamW + x, 0, 1, H);
        ctx.restore();
      }
    }

    // Soft top & bottom gradient cap to prevent zenith/nadir pinching
    const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.11);
    topGrad.addColorStop(0, "rgba(12, 18, 32, 0.72)");
    topGrad.addColorStop(1, "rgba(12, 18, 32, 0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, H * 0.11);

    const botGrad = ctx.createLinearGradient(0, H * 0.89, 0, H);
    botGrad.addColorStop(0, "rgba(12, 18, 32, 0)");
    botGrad.addColorStop(1, "rgba(12, 18, 32, 0.8)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H * 0.89, W, H * 0.11);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    onReady(texture);
  };
  img.src = src;
}

export default function Property3DExplorer() {
  const { state } = useTapServe();
  const [activeTabId, setActiveTabId] = useState<TourTabId>("dining");
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>("T3");
  const [autoRotate, setAutoRotate] = useState(true);
  const [loading, setLoading] = useState(true);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const matRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const cacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const hotspotElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  // Smooth pan target vector
  const panGoalRef = useRef<THREE.Vector3 | null>(null);

  const activeTab =
    TOUR_TABS.find((t) => t.id === activeTabId) || TOUR_TABS[0];
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const selectedHotspot =
    activeTab.hotspots.find((h) => h.id === selectedHotspotId) ||
    activeTab.hotspots[0];

  const unitOrdersMap = useMemo(() => {
    const map = new Map<string, TapServeOrder[]>();
    for (const o of state.orders) {
      if (o.stage === "served") continue;
      const key = o.sourceCode.toUpperCase();
      const arr = map.get(key) || [];
      arr.push(o);
      map.set(key, arr);
    }
    return map;
  }, [state.orders]);

  const activeOrdersForSelected = selectedHotspot.unitCode
    ? unitOrdersMap.get(selectedHotspot.unitCode) || []
    : [];

  const focusHotspot = useCallback((hs: PhotoHotspot) => {
    setSelectedHotspotId(hs.id);
    setAutoRotate(false);
    const dir = sphericalToCartesian(hs.theta, hs.phi, 1).normalize();
    panGoalRef.current = new THREE.Vector3(-dir.x * 0.1, -dir.y * 0.1, -dir.z * 0.1);
    const cam = cameraRef.current;
    if (cam) {
      cam.fov = 60;
      cam.updateProjectionMatrix();
    }
  }, []);

  // Initialize Three.js Equirectangular Sphere (100% Photorealistic, zero low-poly boxes)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, width / height, 0.1, 1200);
    camera.position.set(0, 0, 0.1);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      side: THREE.BackSide,
    });
    matRef.current = material;

    const sphere = new THREE.Mesh(geometry, material);
    sphere.scale.x = -1;
    scene.add(sphere);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = -0.45;
    controls.minPolarAngle = THREE.MathUtils.degToRad(38);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(136);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controlsRef.current = controls;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.035, 42, 88);
      camera.updateProjectionMatrix();
    };
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    ro.observe(container);

    let rafId = 0;
    const camDir = new THREE.Vector3();
    const proj = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (panGoalRef.current) {
        camera.position.lerp(panGoalRef.current, 0.1);
        if (camera.position.distanceTo(panGoalRef.current) < 0.004) {
          panGoalRef.current = null;
        }
      }

      controls.autoRotate = autoRotateRef.current;
      controls.update();
      renderer.render(scene, camera);

      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;
      camera.getWorldDirection(camDir);

      for (const hs of activeTabRef.current.hotspots) {
        const el = hotspotElsRef.current.get(hs.id);
        if (!el) continue;
        const pos = sphericalToCartesian(hs.theta, hs.phi, 420);
        if (pos.clone().normalize().dot(camDir) <= 0.1) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        proj.copy(pos).project(camera);
        const sx = (proj.x * 0.5 + 0.5) * cw;
        const sy = (-proj.y * 0.5 + 0.5) * ch;
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  // Load / swap photorealistic 360° texture on tab change
  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    const url = activeTab.image;
    const cached = cacheRef.current.get(url);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
      setLoading(false);
      return;
    }
    setLoading(true);
    buildSeamlessPanorama(url, (tex) => {
      cacheRef.current.set(url, tex);
      if (matRef.current) {
        matRef.current.map = tex;
        matRef.current.needsUpdate = true;
      }
      setLoading(false);
    });
  }, [activeTab.image]);

  const handleZoom = (delta: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    cam.fov = THREE.MathUtils.clamp(cam.fov + delta, 42, 88);
    cam.updateProjectionMatrix();
  };

  const handleReset = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    panGoalRef.current = null;
    cam.fov = 72;
    cam.updateProjectionMatrix();
    cam.position.set(0, 0, 0.1);
    ctrl.update();
    setAutoRotate(true);
  };

  return (
    <div className="space-y-4">
      {/* 4-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TOUR_TABS.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTabId(tab.id);
                  setSelectedHotspotId(tab.defaultHotspotId);
                  handleReset();
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-2 ${
                  active
                    ? "bg-[#9E1B32] text-white shadow-crimson-glow"
                    : "bg-white text-[#111827] border border-[#C6A65A]/55 hover:border-[#9E1B32]"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#475569] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available Table
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Live Active Order
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#9E1B32]" /> Suite / Venue Pin
          </span>
        </div>
      </div>

      {/* Quick Jump Pin Bar (T1-T15 or R101-R104) */}
      <div className="rounded-2xl bg-[#9E1B32] border border-[#C6A65A] p-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {activeTab.hotspots.map((hs) => {
          const liveOrders = hs.unitCode
            ? unitOrdersMap.get(hs.unitCode) || []
            : [];
          const hasOrder = liveOrders.length > 0;
          const isSelected = hs.id === selectedHotspot.id;
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => focusHotspot(hs)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap border transition flex items-center gap-1.5 ${
                isSelected
                  ? "bg-[#EAD9A6] text-[#111827] border-[#EAD9A6]"
                  : "bg-white/15 text-white border-white/25 hover:border-[#EAD9A6]"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  hasOrder
                    ? "bg-amber-400 animate-pulse"
                    : hs.kind === "table"
                    ? "bg-emerald-400"
                    : "bg-[#EAD9A6]"
                }`}
              />
              {hs.unitCode || hs.label}
              {hasOrder && (
                <span className="text-[10px] opacity-85">
                  ({formatINR(liveOrders[0].totalAmount)})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Photorealistic 360° Sphere Viewport */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-[#C6A65A] shadow-2xl bg-[#111827]">
        <div
          ref={mountRef}
          className="w-full h-[460px] sm:h-[560px] cursor-grab active:cursor-grabbing select-none"
        />

        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0D12]/85 backdrop-blur-md">
            <div className="w-9 h-9 rounded-full border-2 border-[#C6A65A] border-t-transparent animate-spin mb-2" />
            <span className="text-xs uppercase tracking-widest text-[#EAD9A6]">
              Loading Photorealistic 360° View...
            </span>
          </div>
        )}

        {/* Projected Glassmorphic 3D Hotspot Pins Over the Real Photo */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {activeTab.hotspots.map((hs) => {
            const liveOrders = hs.unitCode
              ? unitOrdersMap.get(hs.unitCode) || []
              : [];
            const hasOrder = liveOrders.length > 0;
            const activeOrder = liveOrders[0];
            const isSelected = hs.id === selectedHotspot.id;

            const dotBg = hasOrder
              ? "bg-amber-400"
              : hs.kind === "table"
              ? "bg-emerald-400"
              : "bg-gold";

            return (
              <button
                key={hs.id}
                ref={(el) => {
                  if (el) hotspotElsRef.current.set(hs.id, el);
                  else hotspotElsRef.current.delete(hs.id);
                }}
                type="button"
                onClick={() => focusHotspot(hs)}
                style={{ opacity: 0 }}
                className="absolute top-0 left-0 focus:outline-none transition-opacity duration-150 group"
              >
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-hud shadow-xl transition ${
                    isSelected
                      ? "border-gold ring-2 ring-gold/50 scale-105"
                      : hasOrder
                      ? "border-amber-400/70"
                      : "border-white/25 hover:border-gold"
                  }`}
                >
                  <span className="relative flex h-3 w-3 items-center justify-center">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-65 ${dotBg}`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-2.5 w-2.5 ${dotBg}`}
                    />
                  </span>

                  <span className="text-[11px] font-bold text-white whitespace-nowrap">
                    {hs.unitCode || hs.label}
                  </span>

                  {hasOrder && activeOrder && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold whitespace-nowrap">
                      {formatINR(activeOrder.totalAmount)} •{" "}
                      {activeOrder.stage.toUpperCase()}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Top HUD */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto glass-hud rounded-2xl px-4 py-2.5">
            <div className="text-[10px] uppercase tracking-[0.2em] text-rose-200 font-semibold">
              Photorealistic 360° Virtual Tour • Drag &amp; Scroll Zoom
            </div>
            <div className="font-serif text-base sm:text-lg text-white">
              {activeTab.title}
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className="glass-hud p-2 rounded-full text-white hover:border-rose-300"
              title={autoRotate ? "Pause 360° Auto-Pan" : "Resume 360° Auto-Pan"}
            >
              {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-8)}
              className="glass-hud p-2 rounded-full text-white hover:border-rose-300"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(8)}
              className="glass-hud p-2 rounded-full text-white hover:border-rose-300"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="glass-hud p-2 rounded-full text-white hover:border-rose-300"
              title="Reset 360° View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom-Left Live Status Card + Action Buttons */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col md:flex-row md:items-end justify-between gap-3 pointer-events-none">
          <div className="pointer-events-auto rounded-2xl bg-[#FAF6EE]/95 backdrop-blur-xl border-2 border-[#C6A65A] p-4 max-w-md space-y-2 shadow-xl text-[#111827]">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E1B32]">
                {selectedHotspot.kind === "table" ? (
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                ) : selectedHotspot.kind === "room" ? (
                  <BedDouble className="w-3.5 h-3.5" />
                ) : (
                  <Crown className="w-3.5 h-3.5" />
                )}
                {selectedHotspot.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#9E1B32]/10 text-[10px] text-[#9E1B32] font-bold">
                {selectedHotspot.priceOrSeats}
              </span>
            </div>

            <div className="text-xs text-[#111827] font-bold">
              {selectedHotspot.subtitle}
            </div>
            <p className="text-[11px] text-[#475569] leading-relaxed">
              {selectedHotspot.detail}
            </p>

            {activeOrdersForSelected.length > 0 ? (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-[11px] text-amber-900 flex items-center justify-between gap-2">
                <span>
                  Live Order: <strong>{activeOrdersForSelected[0].id}</strong> (
                  {activeOrdersForSelected[0].guestName})
                </span>
                <span className="font-bold">
                  {formatINR(activeOrdersForSelected[0].totalAmount)} •{" "}
                  {activeOrdersForSelected[0].stage.toUpperCase()}
                </span>
              </div>
            ) : (
              <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Available — Ready for Instant QR Ordering
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex flex-wrap gap-2 self-start md:self-end">
            <Link
              href={selectedHotspot.href}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white font-semibold text-xs shadow-crimson-glow transition"
            >
              Open TapServe ({selectedHotspot.unitCode || "Menu"})
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/customer?tab=booking"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#FAF6EE] text-[#111827] border-2 border-[#C6A65A] text-xs font-bold hover:bg-white transition shadow-md"
            >
              <BedDouble className="w-4 h-4 text-[#9E1B32]" /> Book Stay / Event
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
