import { FoodOrder, Room, ServiceRequest } from "@/types/hospitality";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export interface RoomFolioSummary {
  roomCharge: number;
  foodPaid: number;
  foodDue: number;
  totalFood: number;
  serviceCharges: number;
  roomGst: number; // 12% on room tariff
  foodGst: number; // 5% on due food
  paidFoodGst: number;
  netPayable: number;
}

export function calculateRoomFolio(
  room: Room,
  orders: FoodOrder[],
  serviceRequests: ServiceRequest[]
): RoomFolioSummary {
  const nights = Math.max(1, room.nights || 1);
  const roomCharge = room.status === "occupied" ? room.ratePerNight * nights : 0;

  const roomOrders = orders.filter(
    (o) => o.targetType === "room" && o.targetId === room.id
  );

  const foodPaid = roomOrders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.subtotal, 0);

  const foodDue = roomOrders
    .filter((o) => o.paymentStatus === "pending-folio")
    .reduce((sum, o) => sum + o.subtotal, 0);

  const totalFood = foodPaid + foodDue;

  const serviceCharges = serviceRequests
    .filter((s) => s.roomId === room.id)
    .reduce((sum, s) => sum + s.fee, 0);

  const roomGst = Math.round(roomCharge * 0.12);
  const foodGst = Math.round(foodDue * 0.05);
  const paidFoodGst = Math.round(foodPaid * 0.05);

  const netPayable = roomCharge + foodDue + serviceCharges + roomGst + foodGst;

  return {
    roomCharge,
    foodPaid,
    foodDue,
    totalFood,
    serviceCharges,
    roomGst,
    foodGst,
    paidFoodGst,
    netPayable,
  };
}
