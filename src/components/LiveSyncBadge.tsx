"use client";

import React from "react";
import { useTapServe } from "@/context/TapServeContext";

export default function LiveSyncBadge() {
  const { syncMode } = useTapServe();
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-semibold">
      <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
      Live Cloud Synced{" "}
      <span className="opacity-80 font-normal">
        (
        {syncMode === "supabase-realtime"
          ? "Supabase Realtime"
          : "Cross-Tab + 3s Poll"}
        )
      </span>
    </span>
  );
}
