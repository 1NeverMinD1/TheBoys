import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "player" | "admin";

export interface User {
  name: string;
  phone: string;
  role: UserRole;
  clubId: string | null;
}

interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: "gc-auth" },
  ),
);
