"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BedDouble,
  Bell,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Clock,
  Command,
  Crown,
  Download,
  ExternalLink,
  Flame,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Settings,
  Tag,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import AdminEntryGate, { AdminRole } from "@/components/admin/AdminEntryGate";
import {
  MonthlyBarChart,
  RevenueAreaChart,
  StatusDonutCharts,
} from "@/components/admin/AdminCharts";
import NewBookingDrawer from "@/components/admin/NewBookingDrawer";
import HotelCustomizerStudio from "@/components/HotelCustomizerStudio";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import MenuAndOfferStudio from "@/components/MenuAndOfferStudio";
import { IosInstallModal, usePwaInstall } from "@/components/PwaManager";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES, TABLE_CODES } from "@/data/tapserveSeed";
import { TapServeOrder } from "@/types/tapserve";
import { formatINR, formatTimeAgo } from "@/utils/formatters";
import {
  buildWhatsAppBillUrl,
  downloadOrderInvoicePdf,
} from "@/utils/pdfInvoice";
import {
  shouldAnnounceOnce,
  sourceLabelToHindi,
  stopVoiceAlert,
  triggerStaffAlert,
} from "@/utils/tapServeAudio";

type ModuleKey =
  | "overview"
  | "analytics"
  | "bookings"
  | "rooms"
  | "manager"
  | "kitchen"
  | "waiter"
  | "guests"
  | "coupons"
  | "qr"
  | "settings";

const LUXURY_ROOMS_DATA = [
  {
    code: "R101",
    name: "Jharokha@Rani Mahal",
    bed: "King Carved Canopy • 640 sq.ft",
    rate: 22500,
    status: "Checked In" as const,
    image: "/images/royal_suite_1796797406971.jpg",
  },
  {
    code: "R102",
    name: "Jharokha Royal Plunge",
    bed: "King Four-Poster • 680 sq.ft",
    rate: 24500,
    status: "Available" as const,
    image: "/images/sunken_marble_bath_lantern_glow_1796801678986.jpg",
  },
  {
    code: "R103",
    name: "Heritage Deluxe Suite",
    bed: "Queen Jharokha • 440 sq.ft",
    rate: 12500,
    status: "Reserved" as const,
    image: "/images/deluxe_room_1796797392810.jpg",
  },
  {
    code: "R104",
    name: "Family Courtyard Villa",
    bed: "2 Bedrooms + Lawn • 1,100 sq.ft",
    rate: 36000,
    status: "Checked In" as const,
    image: "/images/family_villa_1796797421387.jpg",
  },
  {
    code: "R105",
    name: "Sandstone Pool Pavilion",
    bed: "King + Pool Deck • 560 sq.ft",
    rate: 18500,
    status: "Cleaning" as const,
    image: "/images/palace_infinity_pool_twilight_1796801668268.jpg",
  },
  {
    code: "R106",
    name: "Keoladeo Sanctuary View",
    bed: "King Balcony • 480 sq.ft",
    rate: 14500,
    status: "Available" as const,
    image: "/images/sandstone_heritage_courtyard_golden_hour_1796801691644.jpg",
  },
];

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

function statusPillClass(status: string) {
  switch (status) {
    case "Checked In":
    case "approved":
    case "paid":
    case "ready":
      return "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35";
    case "Reserved":
    case "preparing":
    case "accepted":
      return "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/35";
    case "Cleaning":
    case "pending":
    case "placed":
      return "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35";
    default:
      return "bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/35";
  }
}

export default function AdminDashboardPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    subscribeEvents,
    approveOrderToKitchen,
    startPreparingOrder,
    markOrderReady,
    markOrderServed,
    payOrder,
    sendInvoiceEmail,
    approveBooking,
    resetDemo,
  } = useTapServe();

  const { isIos, isStandalone, showIosGuide, setShowIosGuide, triggerInstall } =
    usePwaInstall();

  const [role, setRole] = useState<AdminRole>("Founder");
  const [gateForceShow, setGateForceShow] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [qrTab, setQrTab] = useState<"tables" | "rooms">("tables");
  const [origin, setOrigin] = useState("https://royal-heritage-hotel.vercel.app");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isAlertsActive = alertsArmed && soundEnabled;
  const hotel = state.hotelSettings;

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Real-Time Push + Hindi Voice Alerts inside Obsidian Dashboard
  useEffect(() => {
    return subscribeEvents((evt) => {
      if (evt.type === "NEW_ORDER" && evt.orderId) {
        if (!shouldAnnounceOnce(`admin:${evt.orderId}:placed`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `New QR Order — ${evt.sourceLabel || "Guest"}`,
          body: `${evt.itemCount || 1} items waiting Manager approval (${evt.orderId}).`,
          hindiMessage: `नया ऑर्डर आया है! ${locHindi} से ${
            evt.itemCount || 1
          } आइटम का नया ऑर्डर मिला है।`,
          chimeKind: "manager",
          soundEnabled,
          tag: `admin-new-${evt.orderId}`,
        });
      } else if (evt.type === "ORDER_STAGE_CHANGED" && evt.stage === "accepted") {
        stopVoiceAlert();
      } else if (evt.type === "ORDER_STAGE_CHANGED" && evt.stage === "ready" && evt.orderId) {
        if (!shouldAnnounceOnce(`admin:${evt.orderId}:ready`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `Order READY — ${evt.sourceLabel || "Guest"}`,
          body: `${evt.orderId} ready for Waiter pickup.`,
          hindiMessage: `वेटर अलर्ट! ${locHindi} का ऑर्डर सर्व करने के लिए तैयार है।`,
          chimeKind: "waiter",
          soundEnabled,
          tag: `admin-ready-${evt.orderId}`,
        });
      } else if (evt.type === "NEW_BOOKING") {
        if (!shouldAnnounceOnce(`admin:booking:${evt.timestamp}`)) return;
        triggerStaffAlert({
          title: `New Suite / Lawn Booking Request`,
          body: `${evt.sourceLabel || "Direct Booking"} received.`,
          hindiMessage: "रिसेप्शन अलर्ट! नई रूम या बैंक्वेट बुकिंग की रिक्वेस्ट आई है।",
          chimeKind: "manager",
          soundEnabled,
          tag: `admin-booking-${evt.timestamp}`,
        });
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handleMarkPaidAndEmail = async (order: TapServeOrder) => {
    payOrder(order.id, "upi");
    const res = await sendInvoiceEmail({
      ...order,
      paymentStatus: "paid",
      paymentChannel: "upi",
    });
    showToast(
      res.ok
        ? `✅ Invoice PDF Sent to ${res.toEmail || order.guestEmail}!`
        : `Marked Paid (Email note: ${res.error || "check Resend"})`
    );
  };

  // KPI Metrics
  const diningRev = state.orders.reduce((s, o) => s + o.totalAmount, 0);
  const bookingRev = state.bookings.reduce((s, b) => s + b.estimatedAmount, 0);
  const totalRevenue = diningRev + bookingRev;
  const occupancyPct = 78;
  const adr = 18950;
  const revpar = Math.round(adr * (occupancyPct / 100));

  const pendingCount = state.orders.filter((o) => o.stage === "placed").length;
  const kitchenCount = state.orders.filter(
    (o) => o.stage === "accepted" || o.stage === "preparing"
  ).length;
  const waiterReadyCount = state.orders.filter((o) => o.stage === "ready").length;

  const navItems: {
    key: ModuleKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = useMemo(
    () => [
      { key: "overview", label: "Overview", icon: LayoutDashboard },
      { key: "analytics", label: "Analytics", icon: BarChart3 },
      { key: "bookings", label: "Bookings", icon: CalendarCheck, badge: state.bookings.filter((b) => b.status === "pending").length },
      { key: "rooms", label: "Rooms", icon: BedDouble },
      { key: "manager", label: "Live Orders (Mgr)", icon: UtensilsCrossed, badge: pendingCount },
      { key: "kitchen", label: "Kitchen KDS", icon: ChefHat, badge: kitchenCount },
      { key: "waiter", label: "Waiter Queue", icon: BellRing, badge: waiterReadyCount },
      { key: "guests", label: "Guests CRM", icon: Users },
      { key: "coupons", label: "Coupons & 105", icon: Tag },
      { key: "qr", label: "QR Code Studio", icon: QrCode },
      { key: "settings", label: "Settings", icon: Settings },
    ],
    [state.bookings, pendingCount, kitchenCount, waiterReadyCount]
  );

  const handleRoleSwitch = (nextRole: AdminRole) => {
    setRole(nextRole);
    try {
      sessionStorage.setItem("tapserve_admin_role", nextRole);
    } catch {
      // ignore
    }
    if (nextRole === "Manager") setActiveModule("manager");
    else if (nextRole === "Kitchen") setActiveModule("kitchen");
    else if (nextRole === "Waiter") setActiveModule("waiter");
    else setActiveModule("overview");
  };

  const quickSearchMatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const modMatches = navItems.filter((n) =>
      n.label.toLowerCase().includes(q)
    );
    const orderMatches = state.orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.guestName.toLowerCase().includes(q) ||
          o.sourceLabel.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const guestMatches = state.guests
      .filter(
        (g) =>
          g.name.toLowerCase().includes(q) || g.mobile.includes(q)
      )
      .slice(0, 4);
    return { modMatches, orderMatches, guestMatches };
  }, [searchTerm, navItems, state.orders, state.guests]);

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100 flex">
      {/* Cinematic Entry Preloader + Glassmorphic Login + Beam Wipe */}
      <AdminEntryGate
        hotelName={hotel.hotelName}
        heroImageUrl={hotel.heroImageUrl}
        forceShow={gateForceShow}
        onUnlock={(unlockedRole) => {
          setRole(unlockedRole);
          setGateForceShow(false);
        }}
      />

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-20 right-6 z-50 bg-[#161922] border border-[#10B981]/50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs text-[#10B981] font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* LEFT SIDEBAR (240px Fixed Desktop + Slide Mobile Drawer) */}
      {/* ================================================================= */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[240px] shrink-0 bg-[#161922] border-r border-[#242936] flex flex-col justify-between transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto no-scrollbar">
          {/* Hotel Monogram Header */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#242936]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#0B0D12] border border-[#F59E0B]/50 flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4 text-[#F59E0B]" />
              </div>
              <div className="truncate">
                <div className="font-serif text-sm font-bold text-white truncate">
                  {hotel.hotelName}
                </div>
                <div className="text-[10px] uppercase tracking-widest text-[#F59E0B] font-semibold">
                  Aurelia Obsidian
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 11 Navigation Modules */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveModule(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition ${
                    active
                      ? "bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-[#0B0D12]/70 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#F59E0B] text-[#0B0D12] text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Role Switcher */}
        <div className="p-4 border-t border-[#242936] space-y-2 bg-[#0B0D12]/50">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
            Active Role Switcher
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(["Founder", "Manager", "Kitchen", "Waiter"] as AdminRole[]).map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition ${
                    role === r
                      ? "bg-gold-gradient text-[#0B0D12] border-[#F59E0B]"
                      : "bg-[#161922] text-slate-300 border-[#242936] hover:border-[#F59E0B]/50"
                  }`}
                >
                  {r}
                </button>
              )
            )}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MAIN CONTENT SHELL */}
      {/* ================================================================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#0B0D12]/90 backdrop-blur-xl border-b border-[#242936] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#161922] border border-[#242936] text-slate-300"
              aria-label="Open Sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="truncate">
              <div className="text-sm sm:text-base font-serif font-bold text-white truncate">
                {getTimeGreeting()}, {role}
              </div>
              <div className="text-[11px] text-slate-400 hidden sm:block truncate">
                {hotel.hotelName} • Real-Time Operations Center
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#161922] border border-[#242936] hover:border-[#F59E0B]/60 text-xs text-slate-400"
            >
              <Search className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Command Search...</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#0B0D12] text-[10px] text-slate-400 border border-[#242936]">
                ⌘K
              </kbd>
            </button>

            <div className="hidden xl:block">
              <LiveSyncBadge />
            </div>

            <button
              type="button"
              onClick={() => {
                if (isAlertsActive) disarmPushAndVoice();
                else {
                  armPushAndVoice();
                  triggerStaffAlert({
                    title: `${hotel.hotelName} Alerts ON`,
                    body: "Push Notifications, Chimes & Hindi Voice will stay ON until turned off.",
                    hindiMessage:
                      "पुश नोटिफिकेशन और हिंदी वॉयस अलर्ट सक्रिय हो गए हैं।",
                    chimeKind: "manager",
                    soundEnabled: true,
                    tag: "admin-arm",
                  });
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                isAlertsActive
                  ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                  : "border-[#242936] bg-[#161922] text-slate-300 hover:border-[#F59E0B]"
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isAlertsActive ? "Push & Voice ON" : "Enable Push & Voice"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBookingDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow hover:brightness-110 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Booking</span>
            </button>

            {!isStandalone && (
              <button
                type="button"
                onClick={triggerInstall}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#161922] border border-[#242936] text-xs text-slate-300 hover:border-[#F59E0B]"
              >
                <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span className="hidden 2xl:inline">Install PWA</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setGateForceShow(true)}
              title="Replay Cinematic Entry"
              className="hidden md:inline-flex items-center gap-1 p-2 rounded-xl bg-[#161922] border border-[#242936] text-slate-400 hover:text-[#F59E0B]"
            >
              <Play className="w-3.5 h-3.5" />
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#161922] border border-[#242936] text-xs text-[#F59E0B] hover:border-[#F59E0B]"
            >
              Site <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </header>

        {/* Active Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-[1440px] w-full mx-auto">
          {/* --------------------------------------------------------------- */}
          {/* MODULE 1: OVERVIEW */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "overview" && (
            <div className="space-y-6">
              {/* 4 Animated KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Revenue",
                    value: formatINR(totalRevenue),
                    trend: "+24.8% vs OTA Avg",
                    color: "text-[#10B981]",
                  },
                  {
                    label: "Occupancy %",
                    value: `${occupancyPct}%`,
                    trend: "25 of 32 Suites Full",
                    color: "text-[#38BDF8]",
                  },
                  {
                    label: "ADR (Avg Daily Rate)",
                    value: formatINR(adr),
                    trend: "+₹2,150 Direct Gain",
                    color: "text-[#F59E0B]",
                  },
                  {
                    label: "RevPAR",
                    value: formatINR(revpar),
                    trend: "0% OTA Commission",
                    color: "text-[#10B981]",
                  },
                ].map((kpi, idx) => (
                  <motion.div
                    key={kpi.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-2"
                  >
                    <div className="text-xs text-slate-400 font-medium">
                      {kpi.label}
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl font-bold text-white">
                      {kpi.value}
                    </div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full bg-[#0B0D12] border border-[#242936] text-[10px] font-semibold ${kpi.color}`}
                    >
                      {kpi.trend}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Revenue Trend Chart + Latest Reservations & Live Activity */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#F59E0B] font-semibold">
                        Weekly Yield Performance
                      </div>
                      <h2 className="font-serif text-xl font-bold text-white">
                        Suites &amp; TapServe Dining Revenue
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule("analytics")}
                      className="text-xs text-[#F59E0B] hover:underline"
                    >
                      Full Analytics →
                    </button>
                  </div>
                  <RevenueAreaChart />
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#F59E0B]" />
                        Live Activity Feed
                      </h3>
                      <span className="text-[11px] text-[#10B981] font-semibold">
                        Real-Time
                      </span>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {state.orders.slice(0, 5).map((o) => (
                        <div
                          key={o.id}
                          className="rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="truncate">
                            <span className="font-bold text-white">
                              {o.sourceLabel}
                            </span>{" "}
                            <span className="text-slate-400">
                              • {o.guestName} ({formatINR(o.totalAmount)})
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusPillClass(
                              o.stage
                            )}`}
                          >
                            {o.stage}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
                    <h3 className="font-serif text-lg font-bold text-white">
                      Latest Reservations ({state.bookings.length})
                    </h3>
                    <div className="space-y-2">
                      {state.bookings.slice(0, 3).map((bk) => (
                        <div
                          key={bk.id}
                          className="rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 flex items-center justify-between text-xs"
                        >
                          <div className="truncate">
                            <div className="font-semibold text-white">
                              {bk.guestName} • {bk.roomType}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {bk.checkInDate} → {bk.checkOutDate} •{" "}
                              {formatINR(bk.estimatedAmount)}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusPillClass(
                              bk.status
                            )}`}
                          >
                            {bk.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 2: ANALYTICS */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "analytics" && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
                  <h2 className="font-serif text-xl font-bold text-white">
                    7-Day Suites vs Dining Revenue
                  </h2>
                  <RevenueAreaChart />
                </div>
                <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
                  <h2 className="font-serif text-xl font-bold text-white">
                    Monthly Gross Revenue Growth
                  </h2>
                  <MonthlyBarChart />
                </div>
              </div>
              <StatusDonutCharts />
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 3: BOOKINGS */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "bookings" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-bold text-white">
                  Direct Suite &amp; Wedding Lawn Reservations ({state.bookings.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setBookingDrawerOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> New Booking Drawer
                </button>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[11px] text-[#F59E0B]">
                          {bk.id} • {bk.roomCode}
                        </div>
                        <div className="font-serif text-lg font-bold text-white">
                          {bk.guestName}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusPillClass(
                          bk.status
                        )}`}
                      >
                        {bk.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 space-y-1">
                      <div>{bk.roomType}</div>
                      <div className="text-slate-400">
                        {bk.checkInDate} → {bk.checkOutDate} ({bk.guests} Guests)
                      </div>
                      <div className="font-bold text-[#10B981]">
                        {formatINR(bk.estimatedAmount)}
                      </div>
                    </div>
                    {bk.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => approveBooking(bk.id)}
                        className="w-full py-2 rounded-xl bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/40 text-[#10B981] text-xs font-semibold"
                      >
                        Approve Direct Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 4: ROOMS VISUAL GRID */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "rooms" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-white">
                    Heritage Rooms &amp; Suites Matrix ({hotel.roomsCount} Total)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Click Book Suite on any available unit to open the slide-over reservation drawer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingDrawerOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow"
                >
                  + New Room Booking
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {LUXURY_ROOMS_DATA.map((rm) => (
                  <div
                    key={rm.code}
                    className="rounded-2xl bg-[#161922] border border-[#242936] overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="h-44 relative overflow-hidden">
                        <SmartImage
                          src={rm.image}
                          alt={rm.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0B0D12]/90 border border-[#242936] text-xs font-mono font-bold text-[#F59E0B]">
                          {rm.code}
                        </span>
                        <span
                          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full border text-[10px] font-bold ${statusPillClass(
                            rm.status
                          )}`}
                        >
                          {rm.status}
                        </span>
                      </div>
                      <div className="p-4 space-y-1">
                        <h3 className="font-serif text-lg font-bold text-white">
                          {rm.name}
                        </h3>
                        <div className="text-xs text-slate-400">{rm.bed}</div>
                        <div className="text-sm font-bold text-[#F59E0B] pt-1">
                          {formatINR(rm.rate)}{" "}
                          <span className="text-[11px] font-normal text-slate-400">
                            / night
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 pt-0 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingDrawerOpen(true)}
                        className="flex-1 py-2 rounded-xl bg-[#0B0D12] hover:border-[#F59E0B] border border-[#242936] text-xs font-semibold text-white transition"
                      >
                        Book Suite
                      </button>
                      <Link
                        href={`/customer?room=${rm.code}`}
                        target="_blank"
                        className="py-2 px-3 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-semibold"
                      >
                        QR Menu ↗
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 5: LIVE ORDERS (MANAGER) */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "manager" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-4">
                <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-[#F59E0B]" />
                  Incoming QR Orders Waiting Approval ({pendingCount})
                </h2>
                {pendingCount === 0 ? (
                  <div className="rounded-xl bg-[#0B0D12] border border-dashed border-[#242936] p-6 text-center text-xs text-slate-400">
                    All incoming QR orders are approved! Place an order from `/` or `/customer` to test real-time dispatch.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {state.orders
                      .filter((o) => o.stage === "placed")
                      .map((o) => (
                        <div
                          key={o.id}
                          className="rounded-2xl bg-[#0B0D12] border border-[#F59E0B]/50 p-4 space-y-3"
                        >
                          <div className="flex justify-between items-center text-xs">
                            <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B] text-[#0B0D12] font-bold">
                              {o.sourceLabel}
                            </span>
                            <span className="text-slate-400">
                              {o.id} • {formatTimeAgo(o.createdAt)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-200">
                            {o.items.map((i) => `${i.qty}× ${i.name}`).join(" • ")}
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t border-[#242936]">
                            <strong className="text-[#F59E0B] text-sm">
                              {formatINR(o.totalAmount)} ({o.paymentStatus.toUpperCase()})
                            </strong>
                            <button
                              type="button"
                              onClick={() => approveOrderToKitchen(o.id)}
                              className="px-4 py-2 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs flex items-center gap-1"
                            >
                              Approve to Kitchen <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
                <h3 className="font-serif text-lg font-bold text-white">
                  All Active &amp; Paid Bills ({state.orders.length})
                </h3>
                <div className="space-y-2">
                  {state.orders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl bg-[#0B0D12] border border-[#242936] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">
                          {o.sourceLabel} • {o.guestName}
                        </span>{" "}
                        <span className="text-slate-400">
                          ({o.id} • {o.stage.toUpperCase()} •{" "}
                          {formatINR(o.totalAmount)})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {o.paymentStatus === "pending" ? (
                          <button
                            type="button"
                            onClick={() => handleMarkPaidAndEmail(o)}
                            className="px-3 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] font-semibold"
                          >
                            Mark Paid + Email PDF
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#10B981] font-bold">
                            PAID
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            downloadOrderInvoicePdf(
                              o,
                              hotel.hotelName,
                              hotel.address,
                              hotel.phone,
                              hotel.email
                            )
                          }
                          className="p-1.5 rounded-lg bg-[#161922] border border-[#242936] text-slate-300"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={buildWhatsAppBillUrl(o, hotel.hotelName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-[#10B981]/15 text-[#10B981]"
                          title="Share WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 6: KITCHEN KDS */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "kitchen" && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
                <ChefHat className="w-6 h-6 text-[#F59E0B]" />
                Kitchen Display System ({kitchenCount + waiterReadyCount} Tickets)
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.orders
                  .filter(
                    (o) =>
                      o.stage === "accepted" ||
                      o.stage === "preparing" ||
                      o.stage === "ready"
                  )
                  .map((order) => {
                    const sec = Math.max(
                      0,
                      Math.floor(
                        (nowMs -
                          new Date(
                            order.acceptedAt || order.createdAt
                          ).getTime()) /
                          1000
                      )
                    );
                    const timer = `${String(Math.floor(sec / 60)).padStart(
                      2,
                      "0"
                    )}:${String(sec % 60).padStart(2, "0")}`;
                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#161922] border border-[#242936] p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="px-3 py-1 rounded-xl bg-[#F59E0B] text-[#0B0D12] font-bold text-xs">
                              {order.sourceLabel}
                            </span>
                            <span className="font-mono text-xs text-[#38BDF8] font-bold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {timer}
                            </span>
                          </div>
                          <ul className="space-y-1.5 text-xs">
                            {order.items.map((it) => (
                              <li
                                key={it.menuItemId}
                                className="flex justify-between bg-[#0B0D12] px-3 py-2 rounded-lg"
                              >
                                <span>{it.name}</span>
                                <strong className="text-[#F59E0B]">
                                  ×{it.qty}
                                </strong>
                              </li>
                            ))}
                          </ul>
                        </div>
                        {order.stage === "accepted" && (
                          <button
                            type="button"
                            onClick={() => startPreparingOrder(order.id)}
                            className="w-full py-3 rounded-xl bg-[#F59E0B] text-[#0B0D12] font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Flame className="w-4 h-4" /> Start Preparing
                          </button>
                        )}
                        {order.stage === "preparing" && (
                          <button
                            type="button"
                            onClick={() => markOrderReady(order.id)}
                            className="w-full py-3 rounded-xl bg-[#10B981] text-[#0B0D12] font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Mark READY
                          </button>
                        )}
                        {order.stage === "ready" && (
                          <div className="text-center text-xs font-bold text-[#10B981] py-2 bg-[#10B981]/10 rounded-xl border border-[#10B981]/30">
                            ✓ Ready for Waiter Pickup
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 7: WAITER QUEUE */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "waiter" && (
            <div className="space-y-4 max-w-3xl">
              <h2 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
                <BellRing className="w-6 h-6 text-[#10B981]" />
                Waiter Pickup &amp; Table Service ({waiterReadyCount} Ready)
              </h2>
              {waiterReadyCount === 0 ? (
                <div className="rounded-2xl bg-[#161922] border border-[#242936] p-8 text-center text-xs text-slate-400">
                  No orders waiting pickup right now. Mark an order READY in Kitchen KDS to trigger live Waiter alert.
                </div>
              ) : (
                state.orders
                  .filter((o) => o.stage === "ready")
                  .map((o) => (
                    <div
                      key={o.id}
                      className="rounded-2xl bg-[#161922] border-2 border-[#10B981] p-5 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 rounded-xl bg-[#10B981] text-[#0B0D12] font-bold text-xs">
                          PICK UP: {o.sourceLabel}
                        </span>
                        <span className="text-xs text-slate-400">
                          {o.id} • {o.guestName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-200">
                        {o.items.map((i) => `${i.qty}× ${i.name}`).join(" • ")}
                      </div>
                      <button
                        type="button"
                        onClick={() => markOrderServed(o.id)}
                        className="w-full py-3 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs"
                      >
                        Mark Served
                      </button>
                    </div>
                  ))
              )}
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 8: GUESTS CRM */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "guests" && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-white">
                VIP Guests &amp; Loyalty Directory ({state.guests.length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.guests.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-serif text-lg font-bold text-white">
                          {g.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {g.mobile} • {g.email}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] text-[10px] font-bold">
                        {g.tier}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-[#242936] text-xs">
                      <div>
                        <div className="font-bold text-white">{g.visitCount}</div>
                        <div className="text-[10px] text-slate-400">Visits</div>
                      </div>
                      <div>
                        <div className="font-bold text-[#F59E0B]">{g.points}</div>
                        <div className="text-[10px] text-slate-400">Points</div>
                      </div>
                      <div>
                        <div className="font-bold text-[#10B981]">
                          {formatINR(g.totalSpent)}
                        </div>
                        <div className="text-[10px] text-slate-400">Spent</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 9: COUPONS & 105/110 PRICING */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "coupons" && <MenuAndOfferStudio />}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 10: QR CODE STUDIO */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "qr" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-white">
                    Live Scannable QR Code Studio
                  </h2>
                  <p className="text-xs text-slate-400">
                    Branding auto-syncs with {hotel.hotelName} ({hotel.address})
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQrTab("tables")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                      qrTab === "tables"
                        ? "bg-gold-gradient text-[#0B0D12]"
                        : "bg-[#161922] border border-[#242936] text-slate-300"
                    }`}
                  >
                    Tables (T1–T15)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrTab("rooms")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                      qrTab === "rooms"
                        ? "bg-gold-gradient text-[#0B0D12]"
                        : "bg-[#161922] border border-[#242936] text-slate-300"
                    }`}
                  >
                    Rooms (R101–R132)
                  </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
                {(qrTab === "tables" ? TABLE_CODES : ROOM_CODES).map((code) => {
                  const path =
                    qrTab === "tables"
                      ? `/customer?table=${code}`
                      : `/customer?room=${code}`;
                  return (
                    <div
                      key={code}
                      className="rounded-2xl bg-white text-[#111827] p-4 flex flex-col items-center text-center gap-3 border-2 border-[#C6A65A]"
                    >
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#9E1B32]">
                          {hotel.hotelName}
                        </div>
                        <div className="font-serif text-lg font-bold">
                          {qrTab === "tables"
                            ? `Table ${code.slice(1)}`
                            : `Room ${code.slice(1)}`}
                        </div>
                      </div>
                      <QRCodeSVG
                        value={`${origin}${path}`}
                        size={128}
                        fgColor="#111827"
                      />
                      <Link
                        href={path}
                        target="_blank"
                        className="w-full py-1.5 rounded-lg bg-[#9E1B32] text-white text-[11px] font-semibold"
                      >
                        Test Scan ↗
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* MODULE 11: SETTINGS (WHITE-LABEL CUSTOMIZER + RESET DEMO) */}
          {/* --------------------------------------------------------------- */}
          {activeModule === "settings" && (
            <div className="space-y-6">
              <HotelCustomizerStudio />
              <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-white">
                    Reset Demo Data Before Client Pitch
                  </div>
                  <div className="text-xs text-slate-400">
                    Resets orders, bookings, coupons &amp; restores seed state cleanly.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await resetDemo();
                    showToast("Demo data cleanly reset!");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/40 text-[#F43F5E] text-xs font-semibold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Global Command Search Modal (⌘K) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-24 p-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-[#161922] border border-[#242936] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#242936]">
                <Command className="w-4 h-4 text-[#F59E0B]" />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Jump to module, order ID, table, or guest..."
                  className="flex-1 bg-transparent text-sm text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-xs text-slate-400"
                >
                  ESC
                </button>
              </div>
              <div className="p-3 space-y-3 max-h-80 overflow-y-auto text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 px-2 mb-1">
                    Modules
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {quickSearchMatches.modMatches.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => {
                          setActiveModule(m.key);
                          setSearchOpen(false);
                        }}
                        className="px-3 py-2 rounded-lg bg-[#0B0D12] hover:border-[#F59E0B] border border-[#242936] text-left text-slate-200 font-medium"
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                {quickSearchMatches.orderMatches.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 px-2 mb-1">
                      Orders
                    </div>
                    {quickSearchMatches.orderMatches.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          setActiveModule("manager");
                          setSearchOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-lg hover:bg-[#0B0D12] flex justify-between text-slate-300"
                      >
                        <span>
                          {o.id} • {o.sourceLabel} ({o.guestName})
                        </span>
                        <span className="text-[#F59E0B]">{formatINR(o.totalAmount)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over New Booking Drawer */}
      <NewBookingDrawer
        open={bookingDrawerOpen}
        onClose={() => setBookingDrawerOpen(false)}
      />

      <IosInstallModal
        open={showIosGuide}
        isIos={isIos}
        onClose={() => setShowIosGuide(false)}
      />
    </div>
  );
}
