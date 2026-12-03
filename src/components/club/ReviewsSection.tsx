import { useState } from "react";
import { Link } from "react-router";
import { useCreateReview, useReviews } from "@/hooks/useClubs";
import { useAuth } from "@/store/auth";
import { errorMessage } from "@/api/client";
import { pluralize } from "@/lib/format";
import type { Club } from "@/types/club";

function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`${size} tracking-tight`}>
      <span className="text-amber-300">{"★".repeat(rounded)}</span>
      <span className="text-neutral-700">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}

export function ReviewsSection({ club }: { club: Club }) {
  const user = useAuth((s) => s.user);
  const { data: reviews, isLoading } = useReviews(club.id);
  const createReview = useCreateReview(club.id);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const handleSubmit = () => {
    createReview.mutate(
      { rating, text: text.trim() },
      {
        onSuccess: () => {
          setText("");
          setRating(5);
        },
      },
    );
  };

  return (
    <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold">Отзывы</h2>
        <span className="text-sm text-neutral-400">
          {club.reviewsCount} {pluralize(club.reviewsCount, ["оценка", "оценки", "оценок"])}
        </span>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <span className="text-5xl font-black">{club.rating.toFixed(1)}</span>
        <div>
          <Stars value={club.rating} size="text-xl" />
          <p className="text-sm text-neutral-500">средняя оценка игроков</p>
        </div>
      </div>

      {user ? (
        <div className="mb-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
          <p className="text-sm font-semibold">Ваш отзыв</p>
          <div className="flex gap-1 text-2xl">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} из 5`}
                className={`transition ${star <= rating ? "text-amber-300" : "text-neutral-700 hover:text-neutral-500"}`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Расскажите, как поиграли"
            className="w-full resize-none rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-violet-500"
          />
          {createReview.isError && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorMessage(createReview.error)}
            </p>
          )}
          {createReview.isSuccess && <p className="text-sm text-emerald-300">Спасибо! Отзыв опубликован</p>}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={createReview.isPending}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500 disabled:bg-neutral-800 disabled:text-neutral-500"
          >
            {createReview.isPending ? "Публикуем..." : "Опубликовать"}
          </button>
          <p className="text-xs text-neutral-500">Отзыв можно оставить после посещения клуба по брони</p>
        </div>
      ) : (
        <p className="mb-6 rounded-xl border border-dashed border-neutral-800 p-4 text-sm text-neutral-400">
          <Link to={`/login?redirect=/clubs/${club.id}`} className="text-violet-400 hover:underline">
            Войдите
          </Link>
          , чтобы оставить отзыв
        </p>
      )}

      {isLoading ? (
        <div className="h-20 animate-pulse rounded-xl bg-neutral-800" />
      ) : reviews && reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="border-t border-neutral-800 pt-4">
              <div className="mb-1 flex flex-wrap items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-800 text-sm font-bold">
                  {review.author.name.charAt(0).toUpperCase()}
                </span>
                <span className="font-semibold">{review.author.name}</span>
                <Stars value={review.rating} />
                <span className="ml-auto text-xs text-neutral-500">
                  {new Date(review.createdAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
                </span>
              </div>
              {review.text && <p className="text-neutral-300">{review.text}</p>}
            </article>
          ))}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Текстовых отзывов пока нет</p>
      )}
    </section>
  );
}
