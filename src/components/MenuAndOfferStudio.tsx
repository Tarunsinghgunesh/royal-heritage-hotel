"use client";

import React, { useState } from "react";
import {
  IndianRupee,
  Percent,
  Plus,
  Tag,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { TapServeMenuItem } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";

const PHOTO_PRESETS = [
  { label: "Paneer Tikka Platter", url: "/images/kesariya_paneer_tikka_1796801669468.jpg" },
  { label: "Royal Dal Makhani", url: "/images/royal_dal_makhani_1796801679953.jpg" },
  { label: "Courtyard Fine Dining", url: "/images/dining-360.jpg" },
  { label: "Poolside Mocktail", url: "/images/palace_infinity_pool_twilight_1796801668268.jpg" },
  { label: "Heritage Courtyard", url: "/images/sandstone_heritage_courtyard_golden_hour_1796801691644.jpg" },
];

export default function MenuAndOfferStudio() {
  const {
    state,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    toggleMenuAvailability,
    updateMenuPrice,
    updateMenuOffer,
    addMenuItem,
    deleteMenuItem,
    toggleFormula105,
  } = useTapServe();

  const [dishName, setDishName] = useState("");
  const [dishCat, setDishCat] =
    useState<TapServeMenuItem["category"]>("Royal Starters");
  const [dishPrice, setDishPrice] = useState(550);
  const [dishOffer, setDishOffer] = useState(0);
  const [dishVeg, setDishVeg] = useState(true);
  const [dishPhoto, setDishPhoto] = useState(PHOTO_PRESETS[0].url);
  const [dishDesc, setDishDesc] = useState("");

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "flat">("percent");
  const [newVal, setNewVal] = useState(15);
  const [newMin, setNewMin] = useState(500);
  const [newDesc, setNewDesc] = useState("");

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    addMenuItem({
      name: dishName.trim(),
      category: dishCat,
      description:
        dishDesc.trim() ||
        "Freshly prepared by our royal culinary team.",
      price: Math.max(50, Number(dishPrice) || 450),
      offerPercent: Math.max(0, Math.min(80, Number(dishOffer) || 0)),
      isVeg: dishVeg,
      isChefSpecial: true,
      available: true,
      prepTimeMins: 15,
      image: dishPhoto,
      aiTag: dishOffer > 0 ? `${dishOffer}% Special Offer` : "New Arrival",
    });
    setDishName("");
    setDishDesc("");
    setDishOffer(0);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    addCoupon({
      code: newCode.trim().toUpperCase(),
      type: newType,
      value: Number(newVal) || 10,
      minOrder: Number(newMin) || 0,
      active: true,
      description:
        newDesc.trim() ||
        (newType === "percent"
          ? `${newVal}% Off on TapServe`
          : `Flat ₹${newVal} Off`),
    });
    setNewCode("");
    setNewDesc("");
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left 7 Cols: Full Menu CRUD */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#3B0714] flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-rose-700" />
            Menu, Price &amp; Offer Studio ({state.menu.length} Dishes)
          </h2>
          <button
            type="button"
            onClick={toggleFormula105}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              state.formula105Enabled
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-[#6B2135]"
            }`}
          >
            105/110 Direct 5% Offer: {state.formula105Enabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Add New Dish Form */}
        <form
          onSubmit={handleAddDish}
          className="rounded-2xl bg-rose-50/75 border border-rose-200 p-4 space-y-3"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add New Dish to Live Menu
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Dish Name (e.g. Royal Thali)"
              className="sm:col-span-2 rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#3B0714]"
            />
            <select
              value={dishCat}
              onChange={(e) =>
                setDishCat(e.target.value as TapServeMenuItem["category"])
              }
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#3B0714]"
            >
              <option value="Royal Starters">Royal Starters</option>
              <option value="Main Course">Main Course</option>
              <option value="Artisanal Breads">Artisanal Breads</option>
              <option value="Desserts">Desserts</option>
              <option value="Beverages">Beverages</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[10px] text-[#6B2135] font-medium mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                min={50}
                value={dishPrice}
                onChange={(e) => setDishPrice(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-rose-800 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#6B2135] font-medium mb-1">
                Offer (% Off)
              </label>
              <input
                type="number"
                min={0}
                max={75}
                value={dishOffer}
                onChange={(e) => setDishOffer(Number(e.target.value))}
                className="w-full rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-emerald-700 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#6B2135] font-medium mb-1">
                Diet Type
              </label>
              <select
                value={dishVeg ? "veg" : "non-veg"}
                onChange={(e) => setDishVeg(e.target.value === "veg")}
                className="w-full rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714]"
              >
                <option value="veg">● Pure Veg</option>
                <option value="non-veg">▲ Non-Veg</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-[#6B2135] font-medium mb-1">
                Photo Style
              </label>
              <select
                value={dishPhoto}
                onChange={(e) => setDishPhoto(e.target.value)}
                className="w-full rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714]"
              >
                {PHOTO_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={dishDesc}
              onChange={(e) => setDishDesc(e.target.value)}
              placeholder="Short description..."
              className="flex-1 rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#3B0714]"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow shrink-0"
            >
              + Add Dish Live
            </button>
          </div>
        </form>

        {/* Live Menu Items List */}
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          {state.menu.map((item) => {
            const draftVal = priceDrafts[item.id] ?? String(item.price);
            const itemOffer = item.offerPercent || 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-rose-200 p-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm"
              >
                <div className="min-w-[160px] flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                      }`}
                    />
                    <span className="font-bold text-[#3B0714] truncate">
                      {item.name}
                    </span>
                    {itemOffer > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                        {itemOffer}% OFF
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#6B2135] mt-0.5">
                    {item.category} • Current: {formatINR(item.price)}
                  </div>
                </div>

                {/* Price Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(50, item.price - 50);
                      updateMenuPrice(item.id, next);
                      setPriceDrafts((p) => ({ ...p, [item.id]: String(next) }));
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-bold"
                    title="Decrease ₹50"
                  >
                    -₹50
                  </button>
                  <div className="relative">
                    <IndianRupee className="w-3 h-3 text-rose-700 absolute left-1.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      value={draftVal}
                      onChange={(e) =>
                        setPriceDrafts((p) => ({
                          ...p,
                          [item.id]: e.target.value,
                        }))
                      }
                      onBlur={() => {
                        const val = Number(priceDrafts[item.id]);
                        if (val > 0) updateMenuPrice(item.id, val);
                      }}
                      className="w-20 rounded-lg bg-rose-50/70 border border-rose-300 pl-5 pr-1.5 py-1 text-xs text-rose-800 font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = item.price + 50;
                      updateMenuPrice(item.id, next);
                      setPriceDrafts((p) => ({ ...p, [item.id]: String(next) }));
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-bold"
                    title="Increase ₹50"
                  >
                    +₹50
                  </button>

                  {/* Per-Dish Offer % */}
                  <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-300 rounded-lg px-1.5 py-0.5">
                    <Percent className="w-3 h-3 text-emerald-700" />
                    <select
                      value={itemOffer}
                      onChange={(e) =>
                        updateMenuOffer(item.id, Number(e.target.value))
                      }
                      className="bg-transparent text-[10px] text-emerald-800 font-bold focus:outline-none"
                    >
                      <option value={0} className="bg-white">No Offer</option>
                      <option value={5} className="bg-white">5% Off</option>
                      <option value={10} className="bg-white">10% Off</option>
                      <option value={15} className="bg-white">15% Off</option>
                      <option value={20} className="bg-white">20% Off</option>
                      <option value={25} className="bg-white">25% Off</option>
                    </select>
                  </div>

                  {/* Stock Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleMenuAvailability(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      item.available
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-rose-100 border-rose-300 text-rose-800"
                    }`}
                  >
                    {item.available ? "In Stock" : "Sold Out"}
                  </button>

                  {/* Delete Dish */}
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition"
                    title="Delete Dish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 5 Cols: Live Coupon Code Generator */}
      <div className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#3B0714] flex items-center gap-2">
          <Tag className="w-5 h-5 text-rose-700" />
          Live Coupon &amp; Discount Creator
        </h2>
        <p className="text-xs text-[#6B2135]">
          Create or pause any promo code here—guests can apply it immediately on <strong>/customer</strong>.
        </p>

        <form onSubmit={handleCreateCoupon} className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="CODE (ROYAL20)"
              className="rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714] uppercase"
            />
            <select
              value={newType}
              onChange={(e) =>
                setNewType(e.target.value as "percent" | "flat")
              }
              className="rounded-xl bg-white border border-rose-200 px-2 py-2 text-xs text-[#3B0714]"
            >
              <option value="percent">% Off</option>
              <option value="flat">Flat ₹ Off</option>
            </select>
            <input
              type="number"
              min={1}
              value={newVal}
              onChange={(e) => setNewVal(Number(e.target.value))}
              placeholder="Value"
              className="rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={newMin}
              onChange={(e) => setNewMin(Number(e.target.value))}
              placeholder="Min Order ₹"
              className="rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714]"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Offer label"
              className="rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs text-[#3B0714]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gold-gradient text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-gold-glow"
          >
            <Plus className="w-4 h-4" /> Launch Live Coupon
          </button>
        </form>

        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {state.coupons.map((cp) => (
            <div
              key={cp.id}
              className="rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs shadow-sm"
            >
              <div>
                <div className="font-mono font-bold text-[#3B0714]">
                  {cp.code} •{" "}
                  <span className="text-rose-700">
                    {cp.type === "percent"
                      ? `${cp.value}% OFF`
                      : `₹${cp.value} OFF`}
                  </span>
                </div>
                <div className="text-[10px] text-[#6B2135]">
                  Min {formatINR(cp.minOrder)} • {cp.description}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCoupon(cp.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                    cp.active
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-slate-100 border-slate-300 text-slate-600"
                  }`}
                >
                  {cp.active ? "ACTIVE" : "PAUSED"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(cp.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"
                  aria-label="Delete coupon"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
