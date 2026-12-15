"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Compass,
  Crown,
  MapPin,
  QrCode,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

export default function HeritageHero3D() {
  const { state } = useTapServe();
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const width = host.clientWidth || 1200;
    const height = host.clientHeight || 620;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c1220, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 160);
    camera.position.set(0, 3.4, 15.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    // Warm Golden Heritage Sky Dome Shader
    const skyGeo = new THREE.SphereGeometry(65, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color("#070B14") },
        uMid: { value: new THREE.Color("#0C1220") },
        uGold: { value: new THREE.Color("#C6A65A") },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uGold;
        varying vec3 vPos;
        void main() {
          float h = normalize(vPos).y;
          vec3 col = mix(uMid, uTop, smoothstep(0.0, 0.7, max(0.0, h)));
          float horizonGlow = exp(-abs(h - 0.04) * 9.5) * (0.45 + 0.08 * sin(uTime * 0.8));
          col += uGold * horizonGlow * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Warm Golden Lighting Rig
    scene.add(new THREE.AmbientLight(0xead9a6, 0.45));
    const sunLight = new THREE.PointLight(0xc6a65a, 42, 48, 1.5);
    sunLight.position.set(0, 6.5, 4.5);
    scene.add(sunLight);

    const rimLeft = new THREE.DirectionalLight(0xffd782, 1.6);
    rimLeft.position.set(-10, 8, 6);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(0x00e5ff, 0.35);
    rimRight.position.set(10, 5, -4);
    scene.add(rimRight);

    // Sculpted Heritage Palace Group (Central Dome + Chhatris + Colonnade + Reflecting Pool)
    const palaceGroup = new THREE.Group();
    scene.add(palaceGroup);

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: 0x2a241b,
      roughness: 0.55,
      metalness: 0.25,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc6a65a,
      roughness: 0.22,
      metalness: 0.85,
      emissive: 0x3d2b07,
      emissiveIntensity: 0.45,
    });

    // Main Plinth & Courtyard Terrace
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.8, 7.5),
      sandstoneMat
    );
    plinth.position.set(0, -0.4, -2);
    palaceGroup.add(plinth);

    const plinthTrim = new THREE.Mesh(
      new THREE.BoxGeometry(16.2, 0.12, 7.7),
      goldTrimMat
    );
    plinthTrim.position.set(0, 0.05, -2);
    palaceGroup.add(plinthTrim);

    // Central Palace Facade
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.2, 3.6),
      sandstoneMat
    );
    core.position.set(0, 1.6, -2.5);
    palaceGroup.add(core);

    // Grand Central Rajasthani Onion Dome + Finial
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.62),
      goldTrimMat
    );
    dome.position.set(0, 3.15, -2.5);
    palaceGroup.add(dome);

    const finial = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 1.15, 16),
      goldTrimMat
    );
    finial.position.set(0, 5.55, -2.5);
    palaceGroup.add(finial);

    // Flanking Heritage Chhatris (Left & Right Domes)
    [-5.1, 5.1].forEach((xPos) => {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.3, 3.0),
        sandstoneMat
      );
      wing.position.set(xPos, 1.15, -2.2);
      palaceGroup.add(wing);

      const sideDome = new THREE.Mesh(
        new THREE.SphereGeometry(1.18, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.6),
        goldTrimMat
      );
      sideDome.position.set(xPos, 2.25, -2.2);
      palaceGroup.add(sideDome);

      const sidePin = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.75, 12),
        goldTrimMat
      );
      sidePin.position.set(xPos, 3.65, -2.2);
      palaceGroup.add(sidePin);
    });

    // Illuminated Sandstone Pillars across the Colonnade
    for (let i = -6; i <= 6; i += 2) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.16, 2.2, 16),
        goldTrimMat
      );
      pillar.position.set(i, 1.1, -0.45);
      palaceGroup.add(pillar);
    }

    // Courtyard Reflecting Water Pool
    const waterGeo = new THREE.PlaneGeometry(36, 24, 32, 32);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x091326,
      roughness: 0.12,
      metalness: 0.9,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.78, 5.5);
    scene.add(water);

    // Drifting Golden Lantern / Ember Particles
    const pCount = 240;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 26;
      pPos[i * 3 + 1] = Math.random() * 8 - 0.4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xead9a6,
      size: 0.085,
      transparent: true,
      opacity: 0.75,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onScroll = () => {
      scrollRef.current = Math.min(1, window.scrollY / 680);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("scroll", onScroll, { passive: true });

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
    ro.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      skyMat.uniforms.uTime.value = t;

      // Scroll-choreographed + pointer-responsive 60fps camera glide
      const targetX = pointerRef.current.x * 1.65 + Math.sin(t * 0.25) * 0.45;
      const targetY = 3.2 - scrollRef.current * 1.15 - pointerRef.current.y * 0.55;
      const targetZ = 14.5 - scrollRef.current * 3.8;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.position.z += (targetZ - camera.position.z) * 0.05;
      camera.lookAt(0, 1.5, -2.0);

      particles.rotation.y = t * 0.03;
      particles.position.y = Math.sin(t * 0.5) * 0.15;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      skyGeo.dispose();
      skyMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      sandstoneMat.dispose();
      goldTrimMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative min-h-[78vh] flex items-center overflow-hidden border-b border-gold/25">
      {/* Live 60fps WebGL Canvas */}
      <div
        ref={canvasHostRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-14 sm:py-20 w-full">
        <div className="max-w-3xl space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-hud text-xs text-champagne"
          >
            <Crown className="w-3.5 h-3.5 text-gold" />
            60fps WebGL 3D Heritage Showcase •{" "}
            <span className="inline-flex items-center gap-1 text-cyan-live">
              <MapPin className="w-3 h-3" /> {state.brand.city}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[1.05]"
          >
            <span className="gold-shimmer-text">{state.brand.hotelName}</span>
            <span className="block text-2xl sm:text-3xl lg:text-4xl text-champagne/90 font-normal mt-2">
              A Luxury Heritage, Bharatpur
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed"
          >
            NH-21, Agra-Jaipur Road, Bharatpur (2–3 km from Keoladeo National Park). Explore 32+ Heritage Suites including Jharokha@Rani Mahal, Courtyard Fine Dining, and our 650/1000-Guest Wedding Lawn—powered by TapServe Cross-Device Sync.
          </motion.p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#property-3d"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <Compass className="w-4 h-4" />
              Explore 3D Property Tour
            </a>
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold transition"
            >
              <UtensilsCrossed className="w-4 h-4 text-gold" />
              TapServe Dining (Table T1)
            </Link>
            <Link
              href="/customer?room=R101"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/20 bg-obsidian/60 text-white hover:border-gold text-xs font-medium transition"
            >
              <BedDouble className="w-4 h-4 text-gold" />
              Jharokha@Rani Mahal
            </Link>
            <Link
              href="/qr-codes"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-cyan-live/40 bg-cyan-live/10 text-cyan-live hover:bg-cyan-live/20 text-xs font-semibold transition"
            >
              <QrCode className="w-4 h-4" />
              Scan QR Standees
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl">
            {[
              { val: "32+", lbl: "Heritage Rooms" },
              { val: "650 / 1000", lbl: "Wedding Lawn Cap." },
              { val: "2–3 km", lbl: "Keoladeo Park" },
              { val: "4.4★", lbl: "955+ Google Reviews" },
            ].map((s) => (
              <div key={s.lbl} className="glass-hud rounded-2xl p-3">
                <div className="font-serif text-lg sm:text-xl text-gold font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-live shrink-0" />
                  {s.val}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
