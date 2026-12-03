import { request } from "@/api/client";
import type { AuthResponse, User } from "@/types/user";

export function login(email: string, password: string) {
  return request<AuthResponse>("/auth/login", { method: "POST", body: { email, password } });
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export function register(input: RegisterInput) {
  return request<AuthResponse>("/auth/register", { method: "POST", body: input });
}

export function getMe() {
  return request<User>("/auth/me");
}
