import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "@/store/auth";
import { useCancelBooking, useMyBookings, usePayBooking } from "@/hooks/useBooking";
import { useNow } from "@/hooks/useNow";
import { formatPrice } from "@/lib/club";
import { addHours, fromDateValue } from "@/lib/booking";
import { pluralize } from "@/lib/format";
import { formatCountdown, seatsLabel } from "@/lib/time";
import { errorMessage } from "@/api/client";
import type { Booking } from "@/types/booking";

type DisplayStatus = "pending" | "upcoming" | "active" | "completed" | "cancelled" | "expired";

const statusUi: Record<DisplayStatus, { label: string; className: string }> = {
  pending: { label: "Ждёт оплаты", className: "bg-amber-500/15 text-amber-300" },
  upcoming: { label: "Подтверждена", className: "bg-emerald-500/15 text-emerald-300" },
  active: { label: "Идёт сейчас", className: "bg-violet-500/20 text-violet-200" },
  completed: { label: "Завершена", className: "bg-neutral-800 text-neutral-400" },
  cancelled: { label: "Отменена", className: "bg-red-500/15 text-red-300" },
  expired: { label: "Не оплачена", className: "bg-neutral-800 text-neutral-500" },
};

function getDisplayStatus(booking: Booking, now: number): DisplayStatus {
  if (booking.status === "cancelled") {
    return "cancelled";
  }
  if (booking.status === "expired") {
    return "expired";
  }
  if (booking.status === "pending_payment") {
    const expiresAt = booking.expiresAt ? new Date(booking.expiresAt).getTime() : 0;
    return expiresAt > now ? "pending" : "expired";
  }
  if (new Date(booking.endsAt).getTime() <= now) {
    return "completed";
  }
  return new Date(booking.startsAt).getTime() <= now ? "active" : "upcoming";
}

const isCurrent = (status: DisplayStatus) => status === "pending" || status === "upcoming" || status === "active";

function BookingCard({ booking, now }: { booking: Booking; now: number }) {
  const status = getDisplayStatus(booking, now);
  const pay = usePayBooking();
  const cancel = useCancelBooking();
  const error = errorMessage(pay.error ?? cancel.error);
  const leftMs = booking.expiresAt ? new Date(booking.expiresAt).getTime() - now : 0;
  const canCancel = (status === "pending" || status === "upcoming") && new Date(booking.startsAt).getTime() > now;

  return (
    <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/clubs/${booking.clubId}`} className="text-lg font-bold hover:text-violet-300">
            {booking.clubName}
          </Link>
          <p className="text-sm text-neutral-400">
            {booking.zoneName} · {booking.tariffName} · места {seatsLabel(booking.seatNumbers)}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusUi[status].className}`}>
          {statusUi[status].label}
        </span>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3 text-sm">
        <div>
          <p className="text-neutral-500">Дата</p>
          <p>{fromDateValue(booking.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}</p>
        </div>
        <div>
          <p className="text-neutral-500">Время</p>
          <p>
            {booking.startTime} – {addHours(booking.startTime, booking.hours)}
          </p>
        </div>
        <div>
          <p className="text-neutral-500">Сумма</p>
          <p className="font-bold">{formatPrice(booking.total)}</p>
        </div>
      </div>

      {status === "pending" && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
          <span className="text-sm text-neutral-300">
            Оплатить в течение{" "}
            <span className="font-bold tabular-nums text-amber-300">{formatCountdown(leftMs)}</span>
          </span>
          <button
            type="button"
            onClick={() => pay.mutate(booking.id)}
            disabled={pay.isPending}
            className="shrink-0 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500 disabled:bg-neutral-800"
          >
            {pay.isPending ? "Оплата..." : "Оплатить"}
          </button>
        </div>
      )}

      {error && <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      <div className="flex items-center justify-between border-t border-neutral-800 pt-3 text-xs text-neutral-500">
        <span>№ {booking.id}</span>
        {canCancel && (
          <button
            type="button"
            onClick={() => cancel.mutate(booking.id)}
            disabled={cancel.isPending}
            className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-300 transition hover:border-red-500 hover:text-red-300"
          >
            {cancel.isPending ? "Отменяем..." : "Отменить"}
          </button>
        )}
      </div>
    </section>
  );
}

export function ProfilePage() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const { data: bookings, isLoading, isError, error, refetch } = useMyBookings();
  const [tab, setTab] = useState<"current" | "history">("current");
  const now = useNow(1000);

  if (!user) {
    return <Navigate to="/login?redirect=/profile" replace />;
  }

  const all = bookings ?? [];
  const current = all.filter((booking) => isCurrent(getDisplayStatus(booking, now)));
  const history = all.filter((booking) => !isCurrent(getDisplayStatus(booking, now)));
  const list = tab === "current" ? current : history;
  const spent = all.filter((booking) => booking.status === "confirmed").reduce((sum, booking) => sum + booking.total, 0);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-black">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold">{user.name}</h1>
          <p className="truncate text-neutral-400">
            {user.email}
            {user.phone ? ` · ${user.phone}` : ""} · {user.role === "club_admin" ? "Администратор клуба" : "Игрок"}
          </p>
        </div>
        <div className="flex gap-8 text-center">
          <div>
            <p className="text-2xl font-bold">{all.length}</p>
            <p className="text-xs text-neutral-500">{pluralize(all.length, ["бронь", "брони", "броней"])}</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{formatPrice(spent)}</p>
            <p className="text-xs text-neutral-500">оплачено</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm transition hover:border-red-500 hover:text-red-300"
        >
          Выйти
        </button>
      </section>

      <div className="flex gap-2">
        {(["current", "history"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === value ? "bg-violet-600" : "border border-neutral-800 text-neutral-400 hover:text-white"
            }`}
          >
            {value === "current" ? `Активные (${current.length})` : `История (${history.length})`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="h-48 animate-pulse rounded-2xl bg-neutral-900" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-900 bg-red-950/40 p-6 text-center">
          <p className="mb-3 text-red-300">{errorMessage(error)}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500"
          >
            Повторить
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-800 py-16 text-center">
          <p className="mb-4 text-neutral-400">
            {tab === "current" ? "Активных броней пока нет" : "История пуста"}
          </p>
          <Link to="/clubs" className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500">
            Найти клуб
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((booking) => (
            <BookingCard key={booking.id} booking={booking} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}
