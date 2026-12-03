import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Booking } from "@/types/booking";

export interface MyBooking extends Booking {
  clubName: string;
  zoneName: string;
  seatsLabel: string;
}

interface MyBookingsState {
  items: MyBooking[];
  add: (booking: MyBooking) => void;
  cancel: (id: string) => void;
}

export const useMyBookings = create<MyBookingsState>()(
  persist(
    (set) => ({
      items: [],
      add: (booking) => set((state) => ({ items: [booking, ...state.items] })),
      cancel: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, status: "cancelled" as const } : item,
          ),
        })),
    }),
    { name: "gc-bookings" },
  ),
);
