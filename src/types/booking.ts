export interface Seat {
  id: string;
  number: number;
  isFree: boolean;
  x: number;
  y: number;
}

export interface BookingRequest {
  clubId: string;
  zoneId: string;
  seatIds: string[];
  date: string;
  startTime: string;
  tariffId: string;
  hours: number;
  total: number;
  customerName: string;
  customerPhone: string;
}

export type BookingStatus = "pending_payment" | "confirmed" | "cancelled" | "expired";

export interface Booking extends BookingRequest {
  id: string;
  status: BookingStatus;
  createdAt: string;
  expiresAt: string | null;
  startsAt: string;
  endsAt: string;
  clubName: string;
  zoneName: string;
  tariffName: string;
  seatNumbers: number[];
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  provider: string;
  status: "pending" | "succeeded" | "failed" | "refunded";
  paymentUrl: string | null;
}
