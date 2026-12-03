import { request } from "@/api/client";
import type { Booking, BookingRequest, Payment, Seat } from "@/types/booking";

export function getZoneSeats(clubId: string, zoneId: string, date: string, startTime: string, hours: number) {
  const params = new URLSearchParams({ date, startTime, hours: String(hours) });
  return request<Seat[]>(
    `/clubs/${encodeURIComponent(clubId)}/zones/${encodeURIComponent(zoneId)}/seats?${params}`,
  );
}

export function createBooking(input: BookingRequest) {
  return request<Booking>("/bookings", { method: "POST", body: input });
}

export function getMyBookings() {
  return request<Booking[]>("/bookings/my");
}

export function cancelBooking(id: string) {
  return request<Booking>(`/bookings/${encodeURIComponent(id)}/cancel`, { method: "POST" });
}

export async function payBooking(bookingId: string) {
  const payment = await request<Payment>("/payments", { method: "POST", body: { bookingId } });
  if (payment.provider === "mock") {
    return request<Payment>(`/payments/${payment.id}/mock-confirm?success=1`, { method: "POST" });
  }
  if (payment.paymentUrl) {
    window.location.href = payment.paymentUrl;
  }
  return payment;
}
