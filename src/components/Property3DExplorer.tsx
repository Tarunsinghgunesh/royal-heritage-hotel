"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ArrowUpRight,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { PROPERTY_3D_SCENES } from "@/data/tapserveSeed";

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

    // Smooth edge crossfade for seamless 360° wrapping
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
  const [sceneIdx, setSceneIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const matRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const cacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const hotspotElsRef = useRef<Map<number, HTMLButtonElement>>(new Map());
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const activeScene = PROPERTY_3D_SCENES[sceneIdx];
  const activeSceneRef = useRef(activeScene);
  activeSceneRef.current = activeScene;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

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
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      side: THREE.BackSide,
    });
    matRef.current = material;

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
    controlsRef.current = controls;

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
  }, []);

  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    const url = activeScene.image;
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
  }, [activeScene.image]);

  const zoom = (delta: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    cam.fov = THREE.MathUtils.clamp(cam.fov + delta, 42, 90);
    cam.updateProjectionMatrix();
  };

  const resetCam = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.fov = 72;
    cam.updateProjectionMatrix();
    cam.position.set(0, 0, 0.1);
    ctrl.update();
  };

  const currentHotspot =
    activeScene.hotspots[activeHotspotIdx] || activeScene.hotspots[0];

  return (
    <div className="space-y-4">
      {/* 5 Scene Tabs */}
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

      {/* 3D Interactive Viewport */}
      <div className="relative rounded-3xl overflow-hidden border border-gold/35 shadow-gold-glow bg-obsidian">
        <div
          ref={mountRef}
          className="w-full h-[430px] sm:h-[520px] cursor-grab active:cursor-grabbing select-none"
        />

        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-obsidian/80 backdrop-blur-md">
            <div className="w-9 h-9 rounded-full border-2 border-gold border-t-transparent animate-spin mb-2" />
            <span className="text-xs uppercase tracking-widest text-champagne">
              Loading 3D AI View...
            </span>
          </div>
        )}

        {/* Projected 3D Hotspots */}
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

        {/* Top HUD */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto glass-hud rounded-2xl px-4 py-2.5">
            <div className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
              3D AI Spatial View • Drag 360°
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
              title="Toggle Orbit"
            >
              {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => zoom(-8)}
              className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoom(8)}
              className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetCam}
              className="glass-hud p-2 rounded-full text-champagne hover:border-gold"
              title="Reset View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Overlay Card */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col md:flex-row md:items-end justify-between gap-3 pointer-events-none">
          <div className="pointer-events-auto glass-hud rounded-2xl p-4 max-w-md space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-cyan-live font-semibold">
              <Sparkles className="w-3 h-3" /> AI Concierge Spatial Insight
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
  );
}
