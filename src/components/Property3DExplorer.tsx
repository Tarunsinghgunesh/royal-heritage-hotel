"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ArrowUpRight,
  BedDouble,
  Box,
  Compass,
  Eye,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  Sparkles,
  UtensilsCrossed,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { PROPERTY_3D_SCENES } from "@/data/tapserveSeed";
import { TapServeOrder } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";

interface SpatialUnit {
  id: string; // "T1".."T15" or "R101".."R104"
  kind: "table" | "room";
  label: string;
  subtitle: string;
  x: number;
  z: number;
  seatsOrRate: string;
  href: string;
}

const SPATIAL_UNITS: SpatialUnit[] = [
  // 15 Courtyard & Poolside Dining Tables (T1 - T15)
  { id: "T1", kind: "table", label: "Table T1", subtitle: "Courtyard Couple Alcove", x: -7.5, z: -2.5, seatsOrRate: "2 Seats", href: "/customer?table=T1" },
  { id: "T2", kind: "table", label: "Table T2", subtitle: "Courtyard Couple Alcove", x: -4.5, z: -2.5, seatsOrRate: "2 Seats", href: "/customer?table=T2" },
  { id: "T3", kind: "table", label: "Table T3", subtitle: "Candlelight Prime Center", x: -1.5, z: -2.5, seatsOrRate: "4 Seats", href: "/customer?table=T3" },
  { id: "T4", kind: "table", label: "Table T4", subtitle: "Royal Salon Four-Seater", x: 1.5, z: -2.5, seatsOrRate: "4 Seats", href: "/customer?table=T4" },
  { id: "T5", kind: "table", label: "Table T5", subtitle: "Jharokha Arch Table", x: 4.5, z: -2.5, seatsOrRate: "4 Seats", href: "/customer?table=T5" },
  { id: "T6", kind: "table", label: "Table T6", subtitle: "Poolside Cabana Deck", x: -7.5, z: 0.8, seatsOrRate: "2 Seats", href: "/customer?table=T6" },
  { id: "T7", kind: "table", label: "Table T7", subtitle: "Poolside Cabana Deck", x: -4.5, z: 0.8, seatsOrRate: "4 Seats", href: "/customer?table=T7" },
  { id: "T8", kind: "table", label: "Table T8", subtitle: "VIP Majlis Family Booth", x: -1.5, z: 0.8, seatsOrRate: "8 Seats", href: "/customer?table=T8" },
  { id: "T9", kind: "table", label: "Table T9", subtitle: "Poolside Sunset Edge", x: 1.5, z: 0.8, seatsOrRate: "4 Seats", href: "/customer?table=T9" },
  { id: "T10", kind: "table", label: "Table T10", subtitle: "Lantern Garden Table", x: 4.5, z: 0.8, seatsOrRate: "4 Seats", href: "/customer?table=T10" },
  { id: "T11", kind: "table", label: "Table T11", subtitle: "Lawn Gazebo Dining", x: -7.5, z: 4.0, seatsOrRate: "4 Seats", href: "/customer?table=T11" },
  { id: "T12", kind: "table", label: "Table T12", subtitle: "Lawn Gazebo Dining", x: -4.5, z: 4.0, seatsOrRate: "4 Seats", href: "/customer?table=T12" },
  { id: "T13", kind: "table", label: "Table T13", subtitle: "Lawn Celebration Table", x: -1.5, z: 4.0, seatsOrRate: "6 Seats", href: "/customer?table=T13" },
  { id: "T14", kind: "table", label: "Table T14", subtitle: "Lawn Celebration Table", x: 1.5, z: 4.0, seatsOrRate: "6 Seats", href: "/customer?table=T14" },
  { id: "T15", kind: "table", label: "Table T15", subtitle: "Royal Courtyard VIP", x: 4.5, z: 4.0, seatsOrRate: "8 Seats", href: "/customer?table=T15" },

  // 4 Signature Heritage Room Wings (R101 - R104 representing R101-R132)
  { id: "R101", kind: "room", label: "Room R101 • Jharokha@Rani Mahal", subtitle: "Signature Royal Couple Suite", x: -6.5, z: -7.2, seatsOrRate: "₹22,500/nt", href: "/customer?room=R101" },
  { id: "R102", kind: "room", label: "Room R102 • King Garden Suite", subtitle: "32+ Heritage Rooms Wing", x: -2.2, z: -7.2, seatsOrRate: "₹14,500/nt", href: "/customer?room=R102" },
  { id: "R103", kind: "room", label: "Room R103 • Double Garden Suite", subtitle: "Family Heritage Wing", x: 2.2, z: -7.2, seatsOrRate: "₹16,500/nt", href: "/customer?room=R103" },
  { id: "R104", kind: "room", label: "Room R104 • Poolside Royal Villa", subtitle: "Sunken Marble Bath Suite", x: 6.5, z: -7.2, seatsOrRate: "₹26,000/nt", href: "/customer?room=R104" },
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
  const [viewMode, setViewMode] = useState<"3d-floor" | "360-walk">("3d-floor");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("T3");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [loading360, setLoading360] = useState(true);

  const floorMountRef = useRef<HTMLDivElement | null>(null);
  const panoMountRef = useRef<HTMLDivElement | null>(null);
  const floorControlsRef = useRef<OrbitControls | null>(null);
  const floorCameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cameraRef360 = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef360 = useRef<OrbitControls | null>(null);
  const matRef360 = useRef<THREE.MeshBasicMaterial | null>(null);
  const cacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const hotspotElsRef = useRef<Map<number, HTMLButtonElement>>(new Map());
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const activeScene = PROPERTY_3D_SCENES[sceneIdx];
  const activeSceneRef = useRef(activeScene);
  activeSceneRef.current = activeScene;

  // Map live orders onto 3D Tables & Rooms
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

  const unitOrdersMapRef = useRef(unitOrdersMap);
  unitOrdersMapRef.current = unitOrdersMap;

  const selectedUnit =
    SPATIAL_UNITS.find((u) => u.id === selectedUnitId) || SPATIAL_UNITS[0];
  const selectedOrders = unitOrdersMap.get(selectedUnit.id) || [];

  // Mode 1: Interactive 3D Dollhouse Floor & Table/Room Raycaster
  useEffect(() => {
    if (viewMode !== "3d-floor") return;
    const container = floorMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f1c);
    scene.fog = new THREE.FogExp2(0x090f1c, 0.022);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    camera.position.set(0, 12.5, 16.5);
    floorCameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.minDistance = 6;
    controls.maxDistance = 28;
    controls.target.set(0, 0, -1);
    floorControlsRef.current = controls;

    // Warm Luxury Lighting
    scene.add(new THREE.AmbientLight(0xead9a6, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffdf9a, 1.5);
    keyLight.position.set(8, 16, 10);
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x00e5ff, 12, 26);
    rimCyan.position.set(9, 4, 2);
    scene.add(rimCyan);

    // Heritage Courtyard Floor + Grid
    const floorGeo = new THREE.PlaneGeometry(28, 22);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x10182a,
      roughness: 0.45,
      metalness: 0.35,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const grid = new THREE.GridHelper(28, 28, 0xc6a65a, 0x1f2c48);
    grid.position.y = 0.01;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.25;
    scene.add(grid);

    // Infinity Pool Feature on Right Side
    const poolMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.12, 8.6),
      new THREE.MeshStandardMaterial({
        color: 0x0b3a53,
        roughness: 0.1,
        metalness: 0.85,
        emissive: 0x05283a,
        emissiveIntensity: 0.7,
      })
    );
    poolMesh.position.set(9.2, 0.06, 0.8);
    scene.add(poolMesh);

    const interactables: THREE.Object3D[] = [];
    const statusMaterials = new Map<string, THREE.MeshStandardMaterial>();

    // Build 3D Tables & 3D Suites
    SPATIAL_UNITS.forEach((unit) => {
      const group = new THREE.Group();
      group.position.set(unit.x, 0, unit.z);

      const statusMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x064e3b,
        emissiveIntensity: 0.65,
        roughness: 0.3,
        metalness: 0.5,
      });
      statusMaterials.set(unit.id, statusMat);

      if (unit.kind === "table") {
        // Pedestal + Marble Table Top + Glowing Brass Candle Lamp
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.35, 0.65, 16),
          new THREE.MeshStandardMaterial({ color: 0xc6a65a, metalness: 0.8, roughness: 0.25 })
        );
        base.position.y = 0.32;
        group.add(base);

        const top = new THREE.Mesh(
          new THREE.CylinderGeometry(0.85, 0.85, 0.1, 24),
          new THREE.MeshStandardMaterial({ color: 0xf8f5ef, roughness: 0.2, metalness: 0.1 })
        );
        top.position.y = 0.7;
        top.userData = { unitId: unit.id };
        interactables.push(top);
        group.add(top);

        // Status Halo Ring around Table
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.02, 0.06, 12, 32),
          statusMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.06;
        ring.userData = { unitId: unit.id };
        interactables.push(ring);
        group.add(ring);

        // Glowing Candle Lamp
        const lamp = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.13, 0.24, 12),
          statusMat
        );
        lamp.position.y = 0.87;
        lamp.userData = { unitId: unit.id };
        interactables.push(lamp);
        group.add(lamp);
      } else {
        // 3D Heritage Suite Pavilion (Sandstone Walls + Golden Dome)
        const roomBox = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 1.85, 2.6),
          new THREE.MeshStandardMaterial({ color: 0x2a2319, roughness: 0.55, metalness: 0.2 })
        );
        roomBox.position.y = 0.92;
        roomBox.userData = { unitId: unit.id };
        interactables.push(roomBox);
        group.add(roomBox);

        const roofTrim = new THREE.Mesh(
          new THREE.BoxGeometry(3.6, 0.14, 2.8),
          new THREE.MeshStandardMaterial({ color: 0xc6a65a, metalness: 0.85, roughness: 0.22 })
        );
        roofTrim.position.y = 1.9;
        group.add(roofTrim);

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6),
          statusMat
        );
        dome.position.y = 1.95;
        dome.userData = { unitId: unit.id };
        interactables.push(dome);
        group.add(dome);
      }

      scene.add(group);
    });

    // Raycaster for direct 3D clicking
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return; // ignore drags
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const uid = hits[0].object.userData?.unitId as string | undefined;
        if (uid) {
          setSelectedUnitId(uid);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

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
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 0.55;
      controls.update();

      // Color status indicators live from active orders
      SPATIAL_UNITS.forEach((u) => {
        const mat = statusMaterials.get(u.id);
        if (!mat) return;
        const orders = unitOrdersMapRef.current.get(u.id);
        if (orders && orders.length > 0) {
          const isReady = orders.some((o) => o.stage === "ready");
          mat.color.set(isReady ? 0x00e5ff : 0xf59e0b);
          mat.emissive.set(isReady ? 0x005f73 : 0x78350f);
        } else {
          mat.color.set(u.kind === "room" ? 0xc6a65a : 0x10b981);
          mat.emissive.set(u.kind === "room" ? 0x4b3a14 : 0x064e3b);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
    };
  }, [viewMode]);

  // Smoothly focus 3D floor camera when selecting a Table/Room pill
  const focusFloorUnit = (unit: SpatialUnit) => {
    setSelectedUnitId(unit.id);
    const ctrl = floorControlsRef.current;
    const cam = floorCameraRef.current;
    if (ctrl && cam) {
      ctrl.target.set(unit.x, 0.5, unit.z);
      cam.position.set(unit.x + 3.2, 6.8, unit.z + 6.5);
      ctrl.update();
    }
  };

  // Mode 2: 360° Equirectangular Sphere Panorama
  useEffect(() => {
    if (viewMode !== "360-walk") return;
    const container = panoMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, width / height, 0.1, 1200);
    camera.position.set(0, 0, 0.1);
    cameraRef360.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      side: THREE.BackSide,
    });
    matRef360.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.x = -1;
    scene.add(mesh);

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
    controls.autoRotateSpeed = 0.45;
    controlsRef360.current = controls;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.035, 42, 90);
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

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      controls.autoRotate = autoRotateRef.current;
      controls.update();
      renderer.render(scene, camera);

      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;
      camera.getWorldDirection(camDir);

      activeSceneRef.current.hotspots.forEach((hs, idx) => {
        const el = hotspotElsRef.current.get(idx);
        if (!el) return;
        const pos = sphericalToCartesian(hs.theta, hs.phi, 420);
        if (pos.clone().normalize().dot(camDir) <= 0.08) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        proj.copy(pos).project(camera);
        const sx = (proj.x * 0.5 + 0.5) * cw;
        const sy = (-proj.y * 0.5 + 0.5) * ch;
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      });
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== "360-walk") return;
    const mat = matRef360.current;
    if (!mat) return;
    const url = activeScene.image;
    const cached = cacheRef.current.get(url);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
      setLoading360(false);
      return;
    }
    setLoading360(true);
    buildSeamlessPanorama(url, (tex) => {
      cacheRef.current.set(url, tex);
      if (matRef360.current) {
        matRef360.current.map = tex;
        matRef360.current.needsUpdate = true;
      }
      setLoading360(false);
    });
  }, [activeScene.image, viewMode]);

  const currentHotspot =
    activeScene.hotspots[activeHotspotIdx] || activeScene.hotspots[0];

  return (
    <div className="space-y-4">
      {/* Top Mode Toggle: 3D Interactive Tables & Rooms vs 360° Panorama Walkthrough */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl glass-panel gap-1">
          <button
            type="button"
            onClick={() => setViewMode("3d-floor")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              viewMode === "3d-floor"
                ? "bg-gold-gradient text-obsidian shadow-gold-glow"
                : "text-slate-200 hover:text-champagne"
            }`}
          >
            <Box className="w-4 h-4" />
            3D Interactive Tables &amp; Rooms Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode("360-walk")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              viewMode === "360-walk"
                ? "bg-gold-gradient text-obsidian shadow-gold-glow"
                : "text-slate-200 hover:text-champagne"
            }`}
          >
            <Eye className="w-4 h-4" />
            360° Property Walkthrough
          </button>
        </div>

        {viewMode === "3d-floor" && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Open Table
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Live Order Cooking
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-live" /> Ready to Serve
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gold" /> Heritage Suite
            </span>
          </div>
        )}
      </div>

      {viewMode === "3d-floor" ? (
        <div className="space-y-3">
          {/* Quick Clickable Strip for T1-T15 + R101-R104 */}
          <div className="glass-hud rounded-2xl p-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SPATIAL_UNITS.map((u) => {
              const hasOrder = (unitOrdersMap.get(u.id)?.length || 0) > 0;
              const isSelected = u.id === selectedUnit.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => focusFloorUnit(u)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap border transition flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-gold-gradient text-obsidian border-gold"
                      : "bg-obsidian/80 text-slate-200 border-white/10 hover:border-gold/50"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      hasOrder
                        ? "bg-amber-400 animate-pulse"
                        : u.kind === "room"
                        ? "bg-gold"
                        : "bg-emerald-400"
                    }`}
                  />
                  {u.id}
                </button>
              );
            })}
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-gold/35 shadow-gold-glow bg-obsidian">
            <div
              ref={floorMountRef}
              className="w-full h-[440px] sm:h-[520px] cursor-grab active:cursor-grabbing"
            />

            <div className="pointer-events-none absolute top-4 left-4 right-4 flex justify-between items-start gap-3">
              <div className="pointer-events-auto glass-hud rounded-2xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-live font-semibold">
                  Click Any 3D Table or Suite Dome
                </div>
                <div className="font-serif text-base sm:text-lg text-white">
                  3D Live Floor: Tables T1–T15, Infinity Pool &amp; Rooms Wing
                </div>
              </div>

              <div className="pointer-events-auto flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    floorCameraRef.current?.position.set(0, 12.5, 16.5);
                    floorControlsRef.current?.target.set(0, 0, -1);
                    floorControlsRef.current?.update();
                  }}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Selected 3D Table / Room Inspector HUD */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-col md:flex-row md:items-end justify-between gap-3 pointer-events-none">
              <div className="pointer-events-auto glass-panel rounded-2xl p-4 max-w-md space-y-2 shadow-gold-glow">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold">
                    {selectedUnit.kind === "table" ? (
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                    ) : (
                      <BedDouble className="w-3.5 h-3.5" />
                    )}
                    {selectedUnit.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-champagne font-semibold">
                    {selectedUnit.seatsOrRate}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{selectedUnit.subtitle}</p>
                {selectedOrders.length > 0 ? (
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 px-3 py-2 text-[11px] text-amber-200">
                    Live Active Order ({selectedOrders[0].id} •{" "}
                    <strong className="uppercase">{selectedOrders[0].stage}</strong>):{" "}
                    {formatINR(selectedOrders[0].totalAmount)}
                  </div>
                ) : (
                  <div className="text-[11px] text-emerald-300">
                    ✓ Ready for instant TapServe QR scan or direct booking
                  </div>
                )}
              </div>

              <div className="pointer-events-auto flex flex-wrap gap-2">
                <Link
                  href={selectedUnit.href}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
                >
                  Open TapServe ({selectedUnit.id})
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/qr-codes"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full glass-hud text-champagne text-xs font-semibold hover:border-gold"
                >
                  <QrCode className="w-4 h-4 text-gold" /> QR Standee
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PROPERTY_3D_SCENES.map((s, idx) => {
              const active = idx === sceneIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSceneIdx(idx);
                    setActiveHotspotIdx(0);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-2 ${
                    active
                      ? "bg-gold-gradient text-obsidian font-semibold shadow-gold-glow"
                      : "glass-panel text-slate-200 hover:border-gold/60"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  {s.title}
                </button>
              );
            })}
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-gold/35 shadow-gold-glow bg-obsidian">
            <div
              ref={panoMountRef}
              className="w-full h-[430px] sm:h-[520px] cursor-grab active:cursor-grabbing select-none"
            />

            {loading360 && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-obsidian/80 backdrop-blur-md">
                <div className="w-9 h-9 rounded-full border-2 border-gold border-t-transparent animate-spin mb-2" />
                <span className="text-xs uppercase tracking-widest text-champagne">
                  Loading 360° Wing...
                </span>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {activeScene.hotspots.map((hs, idx) => (
                <button
                  key={`${activeScene.id}-${idx}`}
                  ref={(el) => {
                    if (el) hotspotElsRef.current.set(idx, el);
                    else hotspotElsRef.current.delete(idx);
                  }}
                  type="button"
                  onClick={() => setActiveHotspotIdx(idx)}
                  style={{ opacity: 0 }}
                  className="absolute top-0 left-0 focus:outline-none transition-opacity duration-150"
                >
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-hud border-gold/50 text-[11px] font-semibold text-white shadow-lg hover:border-gold">
                    <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
                    {hs.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-start justify-between gap-3">
              <div className="pointer-events-auto glass-hud rounded-2xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
                  360° Walkthrough • Drag &amp; Zoom
                </div>
                <div className="font-serif text-base sm:text-lg text-white">
                  {activeScene.title}
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cam = cameraRef360.current;
                    if (cam) {
                      cam.fov = THREE.MathUtils.clamp(cam.fov - 8, 42, 90);
                      cam.updateProjectionMatrix();
                    }
                  }}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cam = cameraRef360.current;
                    if (cam) {
                      cam.fov = THREE.MathUtils.clamp(cam.fov + 8, 42, 90);
                      cam.updateProjectionMatrix();
                    }
                  }}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cam = cameraRef360.current;
                    const ctrl = controlsRef360.current;
                    if (cam && ctrl) {
                      cam.fov = 72;
                      cam.updateProjectionMatrix();
                      cam.position.set(0, 0, 0.1);
                      ctrl.update();
                    }
                  }}
                  className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col md:flex-row md:items-end justify-between gap-3 pointer-events-none">
              <div className="pointer-events-auto glass-hud rounded-2xl p-4 max-w-md space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-cyan-live font-semibold">
                  <Sparkles className="w-3 h-3" /> Spatial AI Insight
                </div>
                <div className="font-serif text-base text-white">
                  {currentHotspot.label}
                </div>
                <p className="text-xs text-slate-300">{currentHotspot.detail}</p>
                <p className="text-[11px] text-champagne/90 pt-1 border-t border-white/10">
                  {activeScene.aiTip}
                </p>
              </div>

              <Link
                href={activeScene.ctaHref}
                className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 self-start md:self-end transition"
              >
                {activeScene.ctaLabel}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
