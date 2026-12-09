export interface BrandConfig {
  hotelName: string;
  city: string;
  tagline: string;
  whatsappNumber: string;
}

export type RoomCategory = "deluxe" | "royal-suite" | "family-villa";
export type RoomStatus = "available" | "occupied" | "needs-cleaning";

export interface Room {
  id: string; // "101" .. "110"
  number: string; // "#101" .. "#110"
  name: string;
  category: RoomCategory;
  categoryLabel: string;
  ratePerNight: number;
  maxGuests: number;
  sizeSqFt: number;
  bedType: string;
  view: string;
  amenities: string[];
  images: string[]; // 3-photo mini-carousel
  status: RoomStatus;
  guestName?: string;
  guestPhone?: string;
  checkInDate?: string;
  checkOutDate?: string;
  nights: number;
  guestsCount: number;
  pinCode?: string; // 4-digit Guest PIN
  stayPassCode?: string;
  wifiPassword: string;
}

export type TableStatus = "available" | "reserved" | "occupied";

export interface DiningTable {
  id: string; // "T01" .. "T10"
  label: string; // "#T01" .. "#T10"
  zone: "Couple Window" | "Garden Gazebo" | "8-Seater Family Booth";
  seats: 2 | 4 | 8;
  tableType: string;
  description: string;
  image: string;
  status: TableStatus;
  guestName?: string;
  reservationTime?: string;
  reservationDate?: string;
}

export interface BanquetPackage {
  id: string;
  tier: "Silver" | "Gold" | "Royal Platinum";
  name: string;
  perPlate: number;
  includes: string[];
}

export interface BanquetHall {
  id: "darbar" | "sapphire";
  name: string;
  capacity: number;
  subtitle: string;
  dimensions: string;
  baseRental: number;
  images: string[];
  highlights: string[];
  packages: BanquetPackage[];
}

export interface BanquetBooking {
  id: string;
  hallId: "darbar" | "sapphire";
  hallName: string;
  eventDate: string;
  eventType: string;
  guestCount: number;
  packageName: string;
  decorAddon: string;
  estimatedTotal: number;
  contactName: string;
  contactPhone: string;
  createdAt: string;
  status: "confirmed" | "hold";
}

export type MenuCategory =
  | "Starters"
  | "Royal Mains"
  | "Artisanal Breads"
  | "Desserts"
  | "Mocktails";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  isVeg: boolean;
  isSignature?: boolean;
  prepTimeMins: number;
  image: string;
  palette: [string, string];
  badge?: string;
}

export interface OrderLineItem {
  menuItemId: string;
  name: string;
  qty: number;
  unitPrice: number;
  isVeg: boolean;
}

export type PaymentMethod = "room-bill" | "upi-card";
export type PaymentStatus = "pending-folio" | "paid";
export type KitchenStatus = "new" | "accepted" | "preparing" | "delivered";

export interface FoodOrder {
  id: string;
  targetType: "room" | "table";
  targetId: string;
  targetLabel: string;
  guestName: string;
  items: OrderLineItem[];
  subtotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  kitchenStatus: KitchenStatus;
  createdAt: string;
  notes?: string;
}

export type ServiceType =
  | "Housekeeping / Room Cleaning"
  | "Fresh Towels & Toiletries"
  | "Mineral Water Bottles"
  | "AC / Wi-Fi Support"
  | "Laundry Pickup"
  | "Local Sightseeing Cab";

export type ServiceStatus = "pending" | "assigned" | "completed";

export interface ServiceRequest {
  id: string;
  roomId: string;
  roomLabel: string;
  guestName: string;
  serviceType: ServiceType;
  fee: number;
  status: ServiceStatus;
  assignedTo?: string;
  createdAt: string;
}

export interface Attraction {
  id: string;
  name: string;
  distanceKm: number;
  travelTime: string;
  category: string;
  description: string;
  image: string;
}

export interface EnquiryLead {
  id: string;
  name: string;
  phone: string;
  enquiryType: "Wedding" | "Group Stay" | "Corporate Event" | "General";
  date: string;
  guests: number;
  notes: string;
  createdAt: string;
  status: "new" | "contacted";
}

export type ReviewCategory =
  | "Family Stays"
  | "Couple Getaways"
  | "Fine Dining"
  | "Banquet Events";

export interface GuestReview {
  id: string;
  author: string;
  city: string;
  category: ReviewCategory;
  rating: number;
  title: string;
  comment: string;
  stayDetail: string;
  date: string;
  verified: boolean;
}

export interface CheckedOutInvoice {
  invoiceNumber: string;
  roomNumber: string;
  roomName: string;
  guestName: string;
  guestPhone?: string;
  nights: number;
  ratePerNight: number;
  roomCharge: number;
  foodPaid: number;
  foodDue: number;
  serviceCharges: number;
  roomGst: number;
  foodGst: number;
  netPayable: number;
  loyaltyCoupon: string;
  checkedOutAt: string;
}

export type StaffRole = "manager" | "chef" | "housekeeping";

export interface HospitalityState {
  brand: BrandConfig;
  rooms: Room[];
  tables: DiningTable[];
  banquetBookings: BanquetBooking[];
  orders: FoodOrder[];
  serviceRequests: ServiceRequest[];
  enquiries: EnquiryLead[];
  reviews: GuestReview[];
  activeStayRoomId: string | null;
}
