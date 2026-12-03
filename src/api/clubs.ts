import { request } from "@/api/client";
import type { Club, ClubSummary } from "@/types/club";
import type { Review } from "@/types/review";

export function getClubs() {
  return request<ClubSummary[]>("/clubs");
}

export function getClubById(id: string) {
  return request<Club>(`/clubs/${encodeURIComponent(id)}`);
}

export function getReviews(clubId: string) {
  return request<Review[]>(`/clubs/${encodeURIComponent(clubId)}/reviews`);
}

export function createReview(clubId: string, input: { rating: number; text: string }) {
  return request<Review>(`/clubs/${encodeURIComponent(clubId)}/reviews`, { method: "POST", body: input });
}
