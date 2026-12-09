"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { createSeedState } from "@/data/seedData";
import {
  BanquetBooking,
  BrandConfig,
  CheckedOutInvoice,
  EnquiryLead,
  FoodOrder,
  GuestReview,
  HospitalityState,
  KitchenStatus,
  OrderLineItem,
  PaymentMethod,
  RoomStatus,
  ServiceRequest,
  ServiceType,
  TableStatus,
} from "@/types/hospitality";
import { calculateRoomFolio } from "@/utils/formatters";
import { roomNumberToHindi, speakHindiAlert } from "@/utils/hindiVoice";

const STORAGE_KEY = "royal_heritage_multipage_v2";

interface HospitalityContextValue {
  state: HospitalityState;
  hydrated: boolean;
  updateBrand: (brand: BrandConfig) => void;
  resetDemoData: () => void;
  unlockRoomWithPin: (roomId: string, pin: string) => boolean;
  logoutStayPortal: () => void;
  bookOrCheckInRoom: (payload: {
    roomId: string;
    guestName: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    guestsCount: number;
  }) => { pinCode: string; stayPassCode: string };
  updateRoomStatus: (roomId: string, status: RoomStatus) => void;
  updateTableStatus: (
    tableId: string,
    status: TableStatus,
    guestName?: string,
    reservationTime?: string,
    reservationDate?: string
  ) => void;
  placeFoodOrder: (payload: {
    targetType: "room" | "table";
    targetId: string;
    guestName: string;
    items: OrderLineItem[];
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => FoodOrder;
  advanceKitchenOrder: (orderId: string, nextStatus: KitchenStatus) => void;
  createServiceRequest: (payload: {
    roomId: string;
    serviceType: ServiceType;
    fee: number;
    guestNameOverride?: string;
  }) => ServiceRequest;
  assignServiceRequest: (reqId: string, staffName: string) => void;
  completeServiceRequest: (reqId: string) => void;
  checkOutRoom: (roomId: string) => CheckedOutInvoice | null;
  createBanquetBooking: (
    booking: Omit<BanquetBooking, "id" | "createdAt" | "status">
  ) => BanquetBooking;
  addEnquiry: (
    enquiry: Omit<EnquiryLead, "id" | "createdAt" | "status">
  ) => EnquiryLead;
  markEnquiryContacted: (id: string) => void;
  addReview: (review: Omit<GuestReview, "id" | "date" | "verified">) => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (v: boolean) => void;
  triggerHindiVoice: (msg: string) => void;
}

const HospitalityContext = createContext<HospitalityContextValue | null>(null);

export function HospitalityProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<HospitalityState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HospitalityState;
        if (parsed && parsed.rooms && parsed.tables && parsed.brand) {
          setState(parsed);
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(createSeedState()));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  const triggerHindiVoice = (msg: string) => {
    speakHindiAlert(msg, voiceEnabled);
  };

  const updateBrand = (brand: BrandConfig) => {
    setState((prev) => ({ ...prev, brand }));
  };

  const resetDemoData = () => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    triggerHindiVoice("डेमो डेटा रीसेट हो गया है। सभी कमरे और टेबल तैयार हैं।");
  };

  const unlockRoomWithPin = (roomId: string, pin: string): boolean => {
    const room = state.rooms.find(
      (r) => r.id === roomId && r.status === "occupied"
    );
    if (!room || !room.pinCode) return false;
    if (room.pinCode.trim() === pin.trim()) {
      setState((prev) => ({ ...prev, activeStayRoomId: room.id }));
      return true;
    }
    return false;
  };

  const logoutStayPortal = () => {
    setState((prev) => ({ ...prev, activeStayRoomId: null }));
  };

  const bookOrCheckInRoom: HospitalityContextValue["bookOrCheckInRoom"] = ({
    roomId,
    guestName,
    guestPhone,
    checkInDate,
    checkOutDate,
    nights,
    guestsCount,
  }) => {
    const pinCode = String(Math.floor(1000 + Math.random() * 9000));
    const initials = guestName
      .trim()
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("")
      .slice(0, 3);
    const stayPassCode = `RH-${roomId}-${initials || "VIP"}`;

    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room) =>
        room.id === roomId
          ? {
              ...room,
              status: "occupied",
              guestName,
              guestPhone,
              checkInDate,
              checkOutDate,
              nights: Math.max(1, nights),
              guestsCount: Math.max(1, guestsCount),
              pinCode,
              stayPassCode,
            }
          : room
      ),
      activeStayRoomId: roomId,
    }));

    triggerHindiVoice(
      `रिसेप्शन अलर्ट! कमरा नंबर ${roomNumberToHindi(
        roomId
      )} में ${guestName} की नई बुकिंग और चेक-इन हो गया है।`
    );

    return { pinCode, stayPassCode };
  };

  const updateRoomStatus = (roomId: string, status: RoomStatus) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => {
        if (r.id !== roomId) return r;
        if (status === "available" || status === "needs-cleaning") {
          return {
            ...r,
            status,
            guestName: undefined,
            guestPhone: undefined,
            checkInDate: undefined,
            checkOutDate: undefined,
            pinCode: undefined,
            stayPassCode: undefined,
            nights: 1,
          };
        }
        return {
          ...r,
          status,
          guestName: r.guestName || "Walk-In Royal Guest",
          pinCode: r.pinCode || String(Math.floor(1000 + Math.random() * 9000)),
          stayPassCode: r.stayPassCode || `RH-${r.id}-VIP`,
        };
      }),
    }));
  };

  const updateTableStatus = (
    tableId: string,
    status: TableStatus,
    guestName?: string,
    reservationTime?: string,
    reservationDate?: string
  ) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              status,
              guestName:
                status === "available"
                  ? undefined
                  : guestName || t.guestName || "VIP Guest",
              reservationTime:
                status === "available"
                  ? undefined
                  : reservationTime || t.reservationTime || "8:30 PM",
              reservationDate:
                status === "available"
                  ? undefined
                  : reservationDate || t.reservationDate || "2026-12-09",
            }
          : t
      ),
    }));

    if (status === "reserved") {
      triggerHindiVoice(
        `डाइनिंग अलर्ट! टेबल नंबर ${tableId} की नई बुकिंग ${
          guestName || "मेहमान"
        } के नाम से हो गई है।`
      );
    }
  };

  const placeFoodOrder: HospitalityContextValue["placeFoodOrder"] = ({
    targetType,
    targetId,
    guestName,
    items,
    paymentMethod,
    notes,
  }) => {
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const orderNumber = Math.floor(4100 + Math.random() * 5800);
    const targetLabel =
      targetType === "room" ? `Room #${targetId}` : `Table #${targetId}`;

    const newOrder: FoodOrder = {
      id: `ORD-${orderNumber}`,
      targetType,
      targetId,
      targetLabel,
      guestName,
      items,
      subtotal,
      paymentMethod,
      paymentStatus: paymentMethod === "upi-card" ? "paid" : "pending-folio",
      kitchenStatus: "new",
      createdAt: new Date().toISOString(),
      notes,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      tables:
        targetType === "table"
          ? prev.tables.map((t) =>
              t.id === targetId && t.status === "available"
                ? {
                    ...t,
                    status: "occupied",
                    guestName,
                    reservationTime: "Dining Now",
                  }
                : t
            )
          : prev.tables,
    }));

    const itemList = items.map((i) => `${i.qty} ${i.name}`).join(" और ");
    if (targetType === "room") {
      triggerHindiVoice(
        `नया ऑर्डर आया है! कमरा नंबर ${roomNumberToHindi(
          targetId
        )} से ${itemList} का ऑर्डर मिला है।`
      );
    } else {
      triggerHindiVoice(
        `नया ऑर्डर आया है! टेबल नंबर ${targetId} से ${itemList} का ऑर्डर मिला है।`
      );
    }

    return newOrder;
  };

  const advanceKitchenOrder = (orderId: string, nextStatus: KitchenStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, kitchenStatus: nextStatus } : o
      ),
    }));
  };

  const createServiceRequest: HospitalityContextValue["createServiceRequest"] = ({
    roomId,
    serviceType,
    fee,
    guestNameOverride,
  }) => {
    const room = state.rooms.find((r) => r.id === roomId);
    const newReq: ServiceRequest = {
      id: `SRV-${Math.floor(810 + Math.random() * 900)}`,
      roomId,
      roomLabel: roomId === "Lobby" ? "Concierge Desk" : `Room #${roomId}`,
      guestName: guestNameOverride || room?.guestName || "Royal Guest",
      serviceType,
      fee,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      serviceRequests: [newReq, ...prev.serviceRequests],
    }));

    triggerHindiVoice(
      `रिसेप्शन अलर्ट! कमरा नंबर ${roomNumberToHindi(
        roomId
      )} से ${serviceType} की रिक्वेस्ट आई है।`
    );
    return newReq;
  };

  const assignServiceRequest = (reqId: string, staffName: string) => {
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((s) =>
        s.id === reqId ? { ...s, status: "assigned", assignedTo: staffName } : s
      ),
    }));
  };

  const completeServiceRequest = (reqId: string) => {
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((s) =>
        s.id === reqId ? { ...s, status: "completed" } : s
      ),
    }));
  };

  const checkOutRoom = (roomId: string): CheckedOutInvoice | null => {
    const room = state.rooms.find((r) => r.id === roomId);
    if (!room) return null;

    const folio = calculateRoomFolio(room, state.orders, state.serviceRequests);
    const invoice: CheckedOutInvoice = {
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(
        10000 + Math.random() * 89999
      )}`,
      roomNumber: room.number,
      roomName: room.name,
      guestName: room.guestName || "Valued Royal Guest",
      guestPhone: room.guestPhone,
      nights: Math.max(1, room.nights || 1),
      ratePerNight: room.ratePerNight,
      roomCharge: folio.roomCharge,
      foodPaid: folio.foodPaid,
      foodDue: folio.foodDue,
      serviceCharges: folio.serviceCharges,
      roomGst: folio.roomGst,
      foodGst: folio.foodGst,
      netPayable: folio.netPayable,
      loyaltyCoupon: "ROYAL20",
      checkedOutAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              status: "needs-cleaning",
              guestName: undefined,
              guestPhone: undefined,
              checkInDate: undefined,
              checkOutDate: undefined,
              pinCode: undefined,
              stayPassCode: undefined,
              nights: 1,
            }
          : r
      ),
      orders: prev.orders.filter(
        (o) => !(o.targetType === "room" && o.targetId === roomId)
      ),
      serviceRequests: prev.serviceRequests.filter((s) => s.roomId !== roomId),
      activeStayRoomId:
        prev.activeStayRoomId === roomId ? null : prev.activeStayRoomId,
    }));

    triggerHindiVoice(
      `चेक-आउट पूरा हुआ! कमरा नंबर ${roomNumberToHindi(
        roomId
      )} अब क्लीनिंग के लिए तैयार है।`
    );

    return invoice;
  };

  const createBanquetBooking: HospitalityContextValue["createBanquetBooking"] = (
    payload
  ) => {
    const newBooking: BanquetBooking = {
      ...payload,
      id: `BQ-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: new Date().toISOString(),
      status: "confirmed",
    };
    setState((prev) => ({
      ...prev,
      banquetBookings: [newBooking, ...prev.banquetBookings],
    }));

    triggerHindiVoice(
      `बधाई हो! ${payload.hallName} के लिए ${payload.guestCount} मेहमानों की नई बुकिंग इंक्वायरी आई है।`
    );
    return newBooking;
  };

  const addEnquiry: HospitalityContextValue["addEnquiry"] = (payload) => {
    const newEnq: EnquiryLead = {
      ...payload,
      id: `ENQ-${Math.floor(200 + Math.random() * 799)}`,
      createdAt: new Date().toISOString(),
      status: "new",
    };
    setState((prev) => ({
      ...prev,
      enquiries: [newEnq, ...prev.enquiries],
    }));
    triggerHindiVoice(
      `रिसेप्शन अलर्ट! ${payload.name} की ओर से ${payload.enquiryType} की नई इंक्वायरी आई है।`
    );
    return newEnq;
  };

  const markEnquiryContacted = (id: string) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === id ? { ...e, status: "contacted" } : e
      ),
    }));
  };

  const addReview: HospitalityContextValue["addReview"] = (payload) => {
    const newRev: GuestReview = {
      ...payload,
      id: `rev-${Date.now()}`,
      date: "Dec 2026",
      verified: true,
    };
    setState((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
    }));
  };

  return (
    <HospitalityContext.Provider
      value={{
        state,
        hydrated,
        updateBrand,
        resetDemoData,
        unlockRoomWithPin,
        logoutStayPortal,
        bookOrCheckInRoom,
        updateRoomStatus,
        updateTableStatus,
        placeFoodOrder,
        advanceKitchenOrder,
        createServiceRequest,
        assignServiceRequest,
        completeServiceRequest,
        checkOutRoom,
        createBanquetBooking,
        addEnquiry,
        markEnquiryContacted,
        addReview,
        voiceEnabled,
        setVoiceEnabled,
        triggerHindiVoice,
      }}
    >
      {children}
    </HospitalityContext.Provider>
  );
}

export function useHospitality() {
  const ctx = useContext(HospitalityContext);
  if (!ctx) {
    throw new Error("useHospitality must be used inside HospitalityProvider");
  }
  return ctx;
}
