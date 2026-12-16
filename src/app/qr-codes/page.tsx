"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import {
  BedDouble,
  Crown,
  Download,
  ExternalLink,
  Printer,
  QrCode,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES, TABLE_CODES } from "@/data/tapserveSeed";

export default function QRCodesPage() {
  const { state } = useTapServe();
  const [tab, setTab] = useState<"tables" | "rooms">("tables");
  const [origin, setOrigin] = useState("https://royal-heritage-hotel.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const codes = tab === "tables" ? TABLE_CODES : ROOM_CODES;
  const hotel = state.hotelSettings;

  const downloadStandeePng = (code: string, label: string) => {
    const canvas = document.getElementById(
      `qr-canvas-${code}`
    ) as HTMLCanvasElement | null;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${hotel.hotelName.replace(/\s+/g, "-")}-${label}-QR.png`;
    a.click();
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="glass-panel rounded-3xl p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-1">
            <QrCode className="w-4 h-4" />
            Live Scannable QR Code Studio
          </div>
          <h1 className="font-serif text-3xl text-white">
            Tables (T1–T15) &amp; Rooms (R101–R132) Standees
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Scan any QR with a phone camera to open{" "}
            <span className="font-mono text-cyan-live">{origin}/customer</span>{" "}
            directly in the meeting!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab("tables")}
            className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
              tab === "tables"
                ? "bg-gold-gradient text-obsidian shadow-gold-glow"
                : "glass-panel text-slate-200"
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Dining Tables (T1–T15)
          </button>
          <button
            type="button"
            onClick={() => setTab("rooms")}
            className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
              tab === "rooms"
                ? "bg-gold-gradient text-obsidian shadow-gold-glow"
                : "glass-panel text-slate-200"
            }`}
          >
            <BedDouble className="w-3.5 h-3.5" />
            Hotel Rooms (R101–R132)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-full border border-gold/40 bg-gold/10 text-champagne text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-gold" />
            Print All Standees
          </button>
        </div>
      </div>

      {/* QR Grid */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {codes.map((code) => {
          const path =
            tab === "tables"
              ? `/customer?table=${code}`
              : `/customer?room=${code}`;
          const fullUrl = `${origin}${path}`;
          const label =
            tab === "tables"
              ? `Table ${code.slice(1)}`
              : `Room ${code.slice(1)}`;

          return (
            <div
              key={code}
              className="luxury-white-card rounded-3xl p-5 flex flex-col items-center text-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-[#9b7d39] font-bold">
                  <Crown className="w-3 h-3" /> {hotel.hotelName}
                </div>
                <div className="text-[10px] text-slate-500 truncate max-w-[190px] mx-auto">
                  {hotel.address}
                </div>
                <h2 className="font-serif text-xl font-bold text-[#0C1220]">
                  {label}
                </h2>
                <div className="text-[10px] text-slate-500">
                  Scan for Digital Menu &amp; Billing
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-2 border-[#C6A65A]/60 shadow-sm">
                <QRCodeSVG
                  value={fullUrl}
                  size={140}
                  bgColor="#FFFFFF"
                  fgColor="#0C1220"
                  level="M"
                />
                {/* Hidden high-res canvas for instant PNG download */}
                <div className="hidden">
                  <QRCodeCanvas
                    id={`qr-canvas-${code}`}
                    value={fullUrl}
                    size={512}
                    bgColor="#FFFFFF"
                    fgColor="#0C1220"
                    includeMargin
                    level="H"
                  />
                </div>
              </div>

              <div className="w-full space-y-2 no-print">
                <div className="text-[10px] font-mono text-slate-500 truncate px-1">
                  {path}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => downloadStandeePng(code, label)}
                    className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0C1220] text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Download className="w-3 h-3" /> Standee
                  </button>
                  <Link
                    href={path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2.5 rounded-xl bg-[#0C1220] hover:bg-[#C6A65A] hover:text-[#0C1220] text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition"
                  >
                    <ExternalLink className="w-3 h-3" /> Preview
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
