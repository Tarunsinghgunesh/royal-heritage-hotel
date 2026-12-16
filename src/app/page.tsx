"use client";

import React, { useState } from "react";
import HeroShowcase from "@/components/customer/HeroShowcase";
import MenuAndThaliSection from "@/components/customer/MenuAndThaliSection";
import RoomsShowcaseSection from "@/components/customer/RoomsShowcaseSection";
import TablePropertyViewSection from "@/components/customer/TablePropertyViewSection";

export default function HomePage() {
  const [selectedSourceType, setSelectedSourceType] = useState<
    "table" | "room"
  >("table");
  const [selectedSourceCode, setSelectedSourceCode] = useState("T1");

  return (
    <div className="bg-white text-[#111827]">
      {/* Section 2: Clean 2-Column Hero Showcase (White #FFFFFF) */}
      <HeroShowcase />

      {/* Section 3: Side-by-Side Organised Menu + Interactive Royal Thali (Soft Blush #FFF7F8) */}
      <MenuAndThaliSection
        selectedSourceType={selectedSourceType}
        selectedSourceCode={selectedSourceCode}
        onSourceChange={(type, code) => {
          setSelectedSourceType(type);
          setSelectedSourceCode(code);
        }}
      />

      {/* Section 4: Luxury Rooms Showcase & Direct Booking Modal (White #FFFFFF) */}
      <RoomsShowcaseSection />

      {/* Section 5: Real Photo Table & Property View (Soft Blush #FFF7F8) */}
      <TablePropertyViewSection
        onSelectTableForOrder={(tableCode) => {
          setSelectedSourceType("table");
          setSelectedSourceCode(tableCode);
        }}
      />
    </div>
  );
}
