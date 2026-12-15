"use client";

import React from "react";
import { useTapServe } from "@/context/TapServeContext";

export default function LiveSyncBadge() {
  const { syncMode } = useTapServe();
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-semibold">
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      Live Cloud Synced{" "}
      <span className="opacity-75 font-normal">
        ({syncMode === "supabase-realtime" ? "Supabase Realtime" : "Cross-Tab + 3s Poll"})
      </span>
    </span>
  );
}
