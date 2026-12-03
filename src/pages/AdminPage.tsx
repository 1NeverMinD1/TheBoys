import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "@/store/auth";
import {
  useAdminBookingAction,
  useAdminBookings,
  useAdminClubs,
  useUpdateTariff,
  useUpdateWorkingHours,
} from "@/hooks/useAdmin";
import { useNow } from "@/hooks/useNow";
import { errorMessage } from "@/api/client";
import { formatPrice, formatWorkingHours } from "@/lib/club";
import { addHours, getNextDays } from "@/lib/booking";
import { seatsLabel } from "@/lib/time";
import { tariffKindLabels } from "@/lib/labels";
import type { Booking, BookingStatus } from "@/types/booking";
import type { Club, Tariff, Zone } from "@/types/club";

type Tab = "bookings" | "tariffs" | "hours";

const statusUi: Record<BookingStatus, { label: string; className: string }> = {
  pending_payment: { label: "Ждёт оплаты", className: "bg-amber-500/15 text-amber-300" },
  confirmed: { label: "Подтверждена", className: "bg-emerald-500/15 text-emerald-300" },
  cancelled: { label: "Отменена", className: "bg-red-500/15 text-red-300" },
  expired: { label: "Не оплачена", className: "bg-neutral-800 text-neutral-500" },
};

const statusFilters: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "Все" },
  { value: "pending_payment", label: "Ждут оплаты" },
  { value: "confirmed", label: "Подтверждённые" },
  { value: "cancelled", label: "Отменённые" },
];

const chipClass = (active: boolean) =>
  `rounded-lg border px-3 py-1.5 text-sm transition ${
    active ? "border-violet-500 bg-violet-600/20 text-violet-200" : "border-neutral-700 text-neutral-300 hover:border-neutral-500"
  }`;

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
      <p className="text-sm text-neutral-400">{label}</p>
      <p className="mt-2 text-2xl font-black sm:text-3xl">{value}</p>
    </div>
  );
}

function BookingsTab({ club }: { club: Club }) {
  const days = useMemo(() => getNextDays(7), []);
  const [date, setDate] = useState(days[0].value);
  const [status, setStatus] = useState<BookingStatus | "">("");
  const { data: bookings, isLoading, isError, error } = useAdminBookings(club.id, date, status);
  const action = useAdminBookingAction(club.id);
  const now = useNow(30_000);

  const canCancel = (booking: Booking) =>
    (booking.status === "pending_payment" || booking.status === "confirmed") &&
    new Date(booking.startsAt).getTime() > now;

  return (
    <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {days.map((day) => (
          <button
            key={day.value}
            type="button"
            onClick={() => setDate(day.value)}
            className={`w-20 shrink-0 rounded-xl border py-2 text-center transition ${
              day.value === date ? "border-violet-500 bg-violet-600/15" : "border-neutral-800 bg-neutral-950 hover:border-neutral-600"
            }`}
          >
            <span className="block text-sm font-semibold capitalize">{day.label}</span>
            <span className="block text-xs text-neutral-500">{day.sub}</span>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {statusFilters.map((filter) => (
          <button key={filter.value} type="button" onClick={() => setStatus(filter.value)} className={chipClass(status === filter.value)}>
            {filter.label}
          </button>
        ))}
      </div>

      {action.isError && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{errorMessage(action.error)}</p>
      )}

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-xl bg-neutral-800" />
      ) : isError ? (
        <p className="text-red-300">{errorMessage(error)}</p>
      ) : !bookings || bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-800 py-10 text-center text-neutral-400">
          На этот день броней нет
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-neutral-500">
              <tr>
                {["Время", "Игрок", "Зона и места", "Сумма", "Статус", ""].map((head) => (
                  <th key={head} className="pb-3 font-medium">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-neutral-800 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-semibold">
                      {booking.startTime}–{addHours(booking.startTime, booking.hours)}
                    </p>
                    <p className="text-xs text-neutral-500">№ {booking.id}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p>{booking.customerName}</p>
                    <p className="text-xs text-neutral-500">{booking.customerPhone}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p>{booking.zoneName}</p>
                    <p className="text-xs text-neutral-500">{seatsLabel(booking.seatNumbers)}</p>
                  </td>
                  <td className="py-3 pr-3 font-semibold">{formatPrice(booking.total)}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusUi[booking.status].className}`}>
                      {statusUi[booking.status].label}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      {booking.status === "pending_payment" && (
                        <button
                          type="button"
                          disabled={action.isPending}
                          onClick={() => action.mutate({ bookingId: booking.id, action: "confirm" })}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
                        >
                          Оплачено на кассе
                        </button>
                      )}
                      {canCancel(booking) && (
                        <button
                          type="button"
                          disabled={action.isPending}
                          onClick={() => action.mutate({ bookingId: booking.id, action: "cancel" })}
                          className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs transition hover:border-red-500 hover:text-red-300 disabled:opacity-50"
                        >
                          Отменить
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function TariffRow({ clubId, zone, tariff }: { clubId: string; zone: Zone; tariff: Tariff }) {
  const [price, setPrice] = useState(String(tariff.price));
  const update = useUpdateTariff(clubId);
  const value = Number(price);
  const changed = price !== String(tariff.price);
  const valid = price.trim() !== "" && Number.isInteger(value) && value >= 0;

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-neutral-800 py-3 first:border-t-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm">{tariff.name}</p>
        <p className="text-xs text-neutral-500">{tariffKindLabels[tariff.kind]}</p>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          step={50}
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className="w-28 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1.5 text-right text-sm outline-none focus:border-violet-500"
        />
        <span className="text-sm text-neutral-500">₸</span>
        <button
          type="button"
          disabled={!changed || !valid || update.isPending}
          onClick={() => update.mutate({ zoneId: zone.id, tariffId: tariff.id, price: value })}
          className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold transition hover:bg-violet-500 disabled:bg-neutral-800 disabled:text-neutral-500"
        >
          {update.isPending ? "..." : "Сохранить"}
        </button>
      </div>
      {update.isSuccess && !changed && <p className="w-full text-xs text-emerald-300">Цена обновлена на сайте</p>}
      {update.isError && <p className="w-full text-xs text-red-300">{errorMessage(update.error)}</p>}
    </div>
  );
}

function TariffsTab({ club }: { club: Club }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {club.zones.map((zone) => (
        <section key={zone.id} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">{zone.name}</h3>
            <span className="text-xs text-neutral-500">{zone.seatsTotal} мест</span>
          </div>
          {zone.tariffs.map((tariff) => (
            <TariffRow key={tariff.id} clubId={club.id} zone={zone} tariff={tariff} />
          ))}
        </section>
      ))}
    </div>
  );
}

function HoursTab({ club }: { club: Club }) {
  const [is24h, setIs24h] = useState(club.workingHours.is24h);
  const [open, setOpen] = useState(club.workingHours.open);
  const [close, setClose] = useState(club.workingHours.close);
  const update = useUpdateWorkingHours(club.id);
  const timeClass =
    "rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-violet-500 disabled:opacity-40";

  return (
    <section className="max-w-lg space-y-5 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
      <p className="text-sm text-neutral-400">
        Сейчас: <span className="text-white">{formatWorkingHours(club.workingHours)}</span>. Игроки не смогут
        забронировать время, когда клуб закрыт.
      </p>
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
        Круглосуточно
        <input type="checkbox" checked={is24h} onChange={(event) => setIs24h(event.target.checked)} className="h-4 w-4 accent-violet-500" />
      </label>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-neutral-400">с</span>
        <input type="time" value={open} disabled={is24h} onChange={(event) => setOpen(event.target.value)} className={timeClass} />
        <span className="text-neutral-400">до</span>
        <input type="time" value={close} disabled={is24h} onChange={(event) => setClose(event.target.value)} className={timeClass} />
      </div>
      {update.isError && <p className="text-sm text-red-300">{errorMessage(update.error)}</p>}
      {update.isSuccess && <p className="text-sm text-emerald-300">Режим работы обновлён</p>}
      <button
        type="button"
        disabled={update.isPending}
        onClick={() =>
          update.mutate(is24h ? { open: "00:00", close: "23:59", is24h: true } : { open, close, is24h: false })
        }
        className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500 disabled:bg-neutral-800"
      >
        Сохранить
      </button>
    </section>
  );
}

export function AdminPage() {
  const user = useAuth((s) => s.user);
  const isAdmin = user?.role === "club_admin";
  const { data: clubs, isLoading, isError, error } = useAdminClubs(isAdmin);
  const club = clubs?.[0];
  const days = useMemo(() => getNextDays(1), []);
  const today = useAdminBookings(club?.id, days[0].value, "");
  const [tab, setTab] = useState<Tab>("bookings");

  if (!user) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="py-20 text-center">
        <h1 className="mb-2 text-2xl font-bold">Кабинет доступен только администраторам клубов</h1>
        <Link to="/" className="text-violet-400 hover:underline">
          На главную
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-neutral-900" />;
  }

  if (isError || !club) {
    return <p className="py-20 text-center text-red-300">{errorMessage(error) ?? "Клуб не привязан к аккаунту"}</p>;
  }

  const todayBookings = today.data ?? [];
  const activeToday = todayBookings.filter((booking) => booking.status === "confirmed" || booking.status === "pending_payment");
  const revenue = todayBookings.filter((booking) => booking.status === "confirmed").reduce((sum, booking) => sum + booking.total, 0);
  const seatsTotal = club.zones.reduce((sum, zone) => sum + zone.seatsTotal, 0);
  const seatsBusy = club.zones.reduce((sum, zone) => sum + zone.seatsTotal - zone.seatsFree, 0);

  const tabs: { value: Tab; label: string }[] = [
    { value: "bookings", label: "Брони" },
    { value: "tariffs", label: "Тарифы" },
    { value: "hours", label: "Режим работы" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-violet-300">Кабинет администратора</p>
          <h1 className="text-3xl font-black">{club.name}</h1>
          <p className="text-sm text-neutral-400">{club.address}</p>
        </div>
        <Link to={`/clubs/${club.id}`} className="rounded-lg border border-neutral-700 px-4 py-2 text-sm transition hover:border-violet-500">
          Страница клуба на сайте
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Броней сегодня" value={String(activeToday.length)} />
        <StatCard label="Оплачено сегодня" value={formatPrice(revenue)} />
        <StatCard label="Занято сейчас" value={`${seatsBusy} из ${seatsTotal}`} />
        <StatCard label="Рейтинг" value={`★ ${club.rating.toFixed(1)}`} />
      </div>

      <div className="flex gap-2">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.value ? "bg-violet-600" : "border border-neutral-800 text-neutral-400 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "bookings" && <BookingsTab club={club} />}
      {tab === "tariffs" && <TariffsTab club={club} />}
      {tab === "hours" && <HoursTab key={formatWorkingHours(club.workingHours)} club={club} />}
    </div>
  );
}
