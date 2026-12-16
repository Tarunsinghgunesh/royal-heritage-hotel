export type OrderStage =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "served";

export type PaymentState = "pending" | "paid";
export type PaymentChannel = "upi" | "cash" | "room-folio";

export interface TapServeMenuItem {
  id: string;
  name: string;
  category:
    | "Royal Starters"
    | "Main Course"
    | "Artisanal Breads"
    | "Desserts"
    | "Beverages";
  description: string;
  price: number;
  offerPercent?: number;
  isVeg: boolean;
  isChefSpecial?: boolean;
  available: boolean;
  prepTimeMins: number;
  image: string;
  aiTag?: string;
}

export interface OrderCartItem {
  menuItemId: string;
  name: string;
  qty: number;
  unitPrice: number;
  isVeg: boolean;
}

export interface TapServeOrder {
  id: string;
  sourceType: "table" | "room";
  sourceCode: string; // "T1".."T15" or "R101".."R132"
  sourceLabel: string; // "Table 3" or "Room 101"
  guestName: string;
  guestMobile: string;
  guestEmail: string;
  items: OrderCartItem[];
  subtotal: number;
  discountAmount: number;
  couponApplied?: string;
  gstAmount: number;
  totalAmount: number;
  specialNotes?: string;
  stage: OrderStage;
  paymentStatus: PaymentState;
  paymentChannel: PaymentChannel;
  createdAt: string;
  acceptedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  servedAt?: string;
}

export interface CouponCode {
  id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
  description: string;
}

export interface GuestProfile {
  id: string;
  name: string;
  mobile: string;
  email: string;
  tier: "Gold" | "Silver" | "Platinum";
  points: number;
  visitCount: number;
  favoriteDishes: string[];
  lastVisit: string;
  totalSpent: number;
}

export interface DirectRoomBooking {
  id: string;
  guestName: string;
  guestMobile: string;
  guestEmail: string;
  roomType:
    | "Jharokha@Rani Mahal"
    | "Heritage Deluxe Suite"
    | "Family Courtyard Villa"
    | "Royal Darbar Banquet / Lawn";
  roomCode: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  estimatedAmount: number;
  notes?: string;
  status: "pending" | "approved" | "checked-in";
  createdAt: string;
}

export interface HotelSettings {
  id: string;
  hotelName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  googleRating: string;
  reviewCount: number;
  roomsCount: string;
  lawnCapacity: string;
  upiId: string;
  primaryColor: string;
  logoUrl: string;
  heroImageUrl: string;
}

export interface TapServeBrand {
  hotelName: string;
  city: string;
  tagline: string;
  whatsappNumber: string;
}

export interface TapServeState {
  hotelSettings: HotelSettings;
  brand: TapServeBrand;
  menu: TapServeMenuItem[];
  orders: TapServeOrder[];
  coupons: CouponCode[];
  guests: GuestProfile[];
  bookings: DirectRoomBooking[];
  formula105Enabled: boolean; // Shows inflated MRP + instant 5% Direct Discount
  googleReviewsBoosted: number;
}

export interface TapServeEvent {
  type:
    | "NEW_ORDER"
    | "ORDER_STAGE_CHANGED"
    | "ORDER_PAID"
    | "NEW_BOOKING"
    | "BOOKING_APPROVED"
    | "STATE_SYNC";
  orderId?: string;
  stage?: OrderStage;
  sourceLabel?: string;
  itemCount?: number;
  message?: string;
  timestamp: number;
}
