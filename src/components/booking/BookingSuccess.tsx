import { Link } from "react-router";
import type { Booking } from "@/types/booking";
import { formatPrice } from "@/lib/club";
import { addHours, formatDateLong } from "@/lib/booking";
import { formatCountdown, seatsLabel } from "@/lib/time";
import { usePayBooking } from "@/hooks/useBooking";
import { useNow } from "@/hooks/useNow";
import { errorMessage } from "@/api/client";

interface BookingSuccessProps {
  booking: Booking;
  isRoom: boolean;
}

export function BookingSuccess({ booking, isRoom }: BookingSuccessProps) {
  const pay = usePayBooking();
  const paid = pay.isSuccess || booking.status === "confirmed";
  const now = useNow(1000, !paid);
  const leftMs = booking.expiresAt ? new Date(booking.expiresAt).getTime() - now : 0;
  const expired = !paid && booking.expiresAt !== null && leftMs <= 0;

  const rows = [
    { label: "Клуб", value: booking.clubName },
    { label: "Зона", value: booking.zoneName },
    { label: "Тариф", value: booking.tariffName },
    { label: "Места", value: seatsLabel(booking.seatNumbers, isRoom) },
    { label: "Дата", value: formatDateLong(booking.date) },
    {
      label: "Время",
      value: `${booking.startTime} – ${addHours(booking.startTime, booking.hours)}`,
    },
    { label: "Сумма", value: formatPrice(booking.total) },
  ];

  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div
        className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
          paid ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-300"
        }`}
      >
        {paid ? "✓" : "⏱"}
      </div>
      <h1 className="mb-2 text-3xl font-black">
        {paid ? "Бронь подтверждена" : "Бронь создана"}
      </h1>
      <p className="mb-8 text-neutral-400">
        Номер брони <span className="font-semibold text-white">{booking.id}</span>
        {paid
          ? ", оплата получена. Ждём вас в клубе!"
          : expired
            ? ", время на оплату вышло, места освобождены"
            : ". Места держатся за вами, пока идёт таймер"}
      </p>

      <dl className="mb-6 space-y-2.5 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 text-left text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-neutral-500">{row.label}</dt>
            <dd className="text-right text-neutral-200 first-letter:uppercase">{row.value}</dd>
          </div>
        ))}
      </dl>

      {!paid && !expired && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <p className="text-sm text-neutral-400">Оплатите в течение</p>
          <p className="my-1 text-4xl font-black tabular-nums text-amber-300">{formatCountdown(leftMs)}</p>
          <button
            type="button"
            onClick={() => pay.mutate(booking.id)}
            disabled={pay.isPending}
            className="mt-3 w-full rounded-xl bg-violet-600 py-3 font-semibold transition hover:bg-violet-500 disabled:bg-neutral-800 disabled:text-neutral-500"
          >
            {pay.isPending ? "Проводим оплату..." : `Оплатить ${formatPrice(booking.total)}`}
          </button>
          {pay.isError && <p className="mt-3 text-sm text-red-300">{errorMessage(pay.error)}</p>}
          <p className="mt-3 text-xs text-neutral-500">Сейчас подключена тестовая оплата, деньги не списываются</p>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to={`/clubs/${booking.clubId}`}
          className="rounded-xl border border-neutral-700 px-5 py-2.5 font-medium transition hover:border-violet-500"
        >
          Вернуться к клубу
        </Link>
        <Link
          to="/profile"
          className="rounded-xl bg-violet-600 px-5 py-2.5 font-medium transition hover:bg-violet-500"
        >
          Мои брони
        </Link>
      </div>
    </div>
  );
}
