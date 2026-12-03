import { request } from "@/api/client";
import type { Booking, BookingStatus } from "@/types/booking";
import type { Club, Tariff, WorkingHours } from "@/types/club";

export function getAdminClubs() {
  return request<Club[]>("/admin/clubs");
}

export function getAdminBookings(clubId: string, filters: { date?: string; status?: BookingStatus }) {
  const params = new URLSearchParams();
  if (filters.date) params.set("date", filters.date);
  if (filters.status) params.set("status", filters.status);
  return request<Booking[]>(`/admin/clubs/${encodeURIComponent(clubId)}/bookings?${params}`);
}

export function confirmClubBooking(clubId: string, bookingId: string) {
  return request<Booking>(`/admin/clubs/${encodeURIComponent(clubId)}/bookings/${encodeURIComponent(bookingId)}/confirm`, {
    method: "POST",
  });
}

export function cancelClubBooking(clubId: string, bookingId: string) {
  return request<Booking>(`/admin/clubs/${encodeURIComponent(clubId)}/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: "POST",
  });
}

export function updateTariff(clubId: string, zoneId: string, tariffId: string, patch: Partial<Pick<Tariff, "price" | "name">>) {
  return request<Club>(
    `/admin/clubs/${encodeURIComponent(clubId)}/zones/${encodeURIComponent(zoneId)}/tariffs/${encodeURIComponent(tariffId)}`,
    { method: "PATCH", body: patch },
  );
}

export function updateClub(clubId: string, patch: { workingHours?: WorkingHours; phone?: string; description?: string }) {
  return request<Club>(`/admin/clubs/${encodeURIComponent(clubId)}`, { method: "PATCH", body: patch });
}
