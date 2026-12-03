import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelClubBooking,
  confirmClubBooking,
  getAdminBookings,
  getAdminClubs,
  updateClub,
  updateTariff,
} from "@/api/admin";
import { clubKeys } from "@/hooks/useClubs";
import { bookingKeys } from "@/hooks/useBooking";
import type { BookingStatus } from "@/types/booking";
import type { WorkingHours } from "@/types/club";

const adminKeys = {
  clubs: ["admin", "clubs"] as const,
  bookings: (clubId: string, date: string, status: string) => ["admin", "bookings", clubId, date, status] as const,
};

export function useAdminClubs(enabled: boolean) {
  return useQuery({ queryKey: adminKeys.clubs, queryFn: getAdminClubs, enabled });
}

export function useAdminBookings(clubId: string | undefined, date: string, status: BookingStatus | "") {
  return useQuery({
    queryKey: adminKeys.bookings(clubId ?? "", date, status),
    queryFn: () => getAdminBookings(clubId as string, { date, status: status || undefined }),
    enabled: Boolean(clubId),
    refetchInterval: 30_000,
  });
}

function useInvalidateAdmin() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: clubKeys.all });
    queryClient.invalidateQueries({ queryKey: bookingKeys.seats });
  };
}

export function useAdminBookingAction(clubId: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: ({ bookingId, action }: { bookingId: string; action: "confirm" | "cancel" }) =>
      action === "confirm" ? confirmClubBooking(clubId, bookingId) : cancelClubBooking(clubId, bookingId),
    onSuccess: invalidate,
  });
}

export function useUpdateTariff(clubId: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: ({ zoneId, tariffId, price }: { zoneId: string; tariffId: string; price: number }) =>
      updateTariff(clubId, zoneId, tariffId, { price }),
    onSuccess: invalidate,
  });
}

export function useUpdateWorkingHours(clubId: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: (workingHours: WorkingHours) => updateClub(clubId, { workingHours }),
    onSuccess: invalidate,
  });
}
