import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createReview, getClubById, getClubs, getReviews } from "@/api/clubs";

export const clubKeys = {
  all: ["clubs"] as const,
  list: () => [...clubKeys.all, "list"] as const,
  detail: (id: string) => [...clubKeys.all, "detail", id] as const,
  reviews: (id: string) => [...clubKeys.all, "reviews", id] as const,
};

export function useClubs() {
  return useQuery({
    queryKey: clubKeys.list(),
    queryFn: getClubs,
    staleTime: 30_000,
  });
}

export function useClub(id: string | undefined) {
  return useQuery({
    queryKey: clubKeys.detail(id ?? ""),
    queryFn: () => getClubById(id as string),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useReviews(clubId: string | undefined) {
  return useQuery({
    queryKey: clubKeys.reviews(clubId ?? ""),
    queryFn: () => getReviews(clubId as string),
    enabled: Boolean(clubId),
  });
}

export function useCreateReview(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { rating: number; text: string }) => createReview(clubId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clubKeys.all });
    },
  });
}
