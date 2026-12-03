export type UserRole = "player" | "club_admin";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  clubId: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
