import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelBooking, createBooking, getMyBookings, getZoneSeats, payBooking } from "@/api/bookings";
import { clubKeys } from "@/hooks/useClubs";
import { useAuth } from "@/store/auth";

export const bookingKeys = {
  my: ["bookings", "my"] as const,
  seats: ["seats"] as const,
};

export function useZoneSeats(
  clubId: string | undefined,
  zoneId: string | undefined,
  date: string,
  startTime: string | null,
  hours: number,
) {
  return useQuery({
    queryKey: [...bookingKeys.seats, clubId, zoneId, date, startTime, hours],
    queryFn: () => getZoneSeats(clubId as string, zoneId as string, date, startTime as string, hours),
    enabled: Boolean(clubId && zoneId && startTime),
    staleTime: 10_000,
  });
}

function useInvalidateBookings() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: bookingKeys.my });
    queryClient.invalidateQueries({ queryKey: bookingKeys.seats });
    queryClient.invalidateQueries({ queryKey: clubKeys.all });
    queryClient.invalidateQueries({ queryKey: ["admin"] });
  };
}

export function useCreateBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: createBooking, onSuccess: invalidate });
}

export function useMyBookings() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: bookingKeys.my,
    queryFn: getMyBookings,
    enabled: Boolean(token),
    staleTime: 0,
  });
}

export function useCancelBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: cancelBooking, onSuccess: invalidate });
}

export function usePayBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: payBooking, onSuccess: invalidate });
}
