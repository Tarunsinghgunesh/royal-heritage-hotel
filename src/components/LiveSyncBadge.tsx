"use client";

import React from "react";
import { useTapServe } from "@/context/TapServeContext";

export default function LiveSyncBadge() {
  const { syncMode } = useTapServe();
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-[11px] font-semibold">
      <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
      {syncMode === "supabase-realtime" ? "Connected (Realtime)" : "Live Sync"}
    </span>
  );
}
