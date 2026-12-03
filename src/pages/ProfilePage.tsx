import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "@/store/auth";
import { useMyBookings, type MyBooking } from "@/store/bookings";
import { formatPrice } from "@/lib/club";
import { addHours, fromDateValue, toDateValue } from "@/lib/booking";
import { pluralize } from "@/lib/format";

type DisplayStatus = MyBooking["status"];

const statusUi: Record<DisplayStatus, { label: string; className: string }> = {
  confirmed: {
    label: "Подтверждена",
    className: "bg-emerald-500/15 text-emerald-300",
  },
  pending_payment: {
    label: "Ждёт оплаты",
    className: "bg-amber-500/15 text-amber-300",
  },
  cancelled: { label: "Отменена", className: "bg-red-500/15 text-red-300" },
  completed: {
    label: "Завершена",
    className: "bg-neutral-800 text-neutral-400",
  },
};

const digits = (value: string) => value.replace(/\D/g, "");

function getDisplayStatus(booking: MyBooking, today: string): DisplayStatus {
  if (booking.status === "cancelled") {
    return "cancelled";
  }
  if (booking.status === "completed" || booking.date < today) {
    return "completed";
  }
  return booking.status;
}

export function ProfilePage() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const items = useMyBookings((s) => s.items);
  const cancel = useMyBookings((s) => s.cancel);
  const [tab, setTab] = useState<"active" | "history">("active");

  if (!user) {
    return <Navigate to="/login?redirect=/profile" replace />;
  }

  const today = toDateValue(new Date());
  const mine = items.filter(
    (booking) => digits(booking.customerPhone) === digits(user.phone),
  );
  const active = mine.filter((booking) => {
    const status = getDisplayStatus(booking, today);
    return status === "confirmed" || status === "pending_payment";
  });
  const history = mine.filter((booking) => !active.includes(booking));
  const list = tab === "active" ? active : history;
  const spent = mine
    .filter((booking) => booking.status !== "cancelled")
    .reduce((sum, booking) => sum + booking.total, 0);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-black">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold">{user.name}</h1>
          <p className="text-neutral-400">
            {user.phone} ·{" "}
            {user.role === "admin" ? "Администратор клуба" : "Игрок"}
          </p>
        </div>
        <div className="flex gap-8 text-center">
          <div>
            <p className="text-2xl font-bold">{mine.length}</p>
            <p className="text-xs text-neutral-500">
              {pluralize(mine.length, ["бронь", "брони", "броней"])}
            </p>
          </div>
          <div>
            <p className="text-2xl font-bold">{formatPrice(spent)}</p>
            <p className="text-xs text-neutral-500">потрачено</p>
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
        {(["active", "history"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === value
                ? "bg-violet-600"
                : "border border-neutral-800 text-neutral-400 hover:text-white"
            }`}
          >
            {value === "active"
              ? `Активные (${active.length})`
              : `История (${history.length})`}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-800 py-16 text-center">
          <p className="mb-4 text-neutral-400">
            {tab === "active" ? "Активных броней пока нет" : "История пуста"}
          </p>
          <Link
            to="/clubs"
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
          >
            Найти клуб
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((booking) => {
            const status = getDisplayStatus(booking, today);
            return (
              <section
                key={booking.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/clubs/${booking.clubId}`}
                      className="text-lg font-bold hover:text-violet-300"
                    >
                      {booking.clubName}
                    </Link>
                    <p className="text-sm text-neutral-400">
                      {booking.zoneName} · места {booking.seatsLabel}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusUi[status].className}`}
                  >
                    {statusUi[status].label}
                  </span>
                </div>
                <div className="mb-4 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-neutral-500">Дата</p>
                    <p>
                      {fromDateValue(booking.date).toLocaleDateString("ru-RU", {
                        day: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Время</p>
                    <p>
                      {booking.startTime} –{" "}
                      {addHours(booking.startTime, booking.hours)}
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Сумма</p>
                    <p className="font-bold">{formatPrice(booking.total)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-neutral-800 pt-3 text-xs text-neutral-500">
                  <span>№ {booking.id}</span>
                  {tab === "active" && (
                    <button
                      type="button"
                      onClick={() => cancel(booking.id)}
                      className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-300 transition hover:border-red-500 hover:text-red-300"
                    >
                      Отменить
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
