import { useAuth } from "@/store/auth";

export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3000";

export class ApiError extends Error {
  code: string;
  status: number;
  details: string[];

  constructor(message: string, code: string, status: number, details: string[] = []) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = useAuth.getState().token;
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError("Сервер недоступен. Проверь, что бэкенд запущен", "NETWORK_ERROR", 0);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      useAuth.getState().logout();
    }
    throw new ApiError(
      data?.details?.[0] ?? data?.message ?? "Что-то пошло не так",
      data?.code ?? "UNKNOWN",
      response.status,
      data?.details ?? [],
    );
  }

  return data as T;
}

export function errorMessage(error: unknown): string | null {
  if (!error) {
    return null;
  }
  return error instanceof Error ? error.message : "Что-то пошло не так";
}
