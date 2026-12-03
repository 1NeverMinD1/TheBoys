import type { Tariff, WorkingHours } from "@/types/club";

const ASTANA_OFFSET_MS = 5 * 60 * 60 * 1000;

export function astanaNow(): { date: string; hour: number } {
  const shifted = new Date(Date.now() + ASTANA_OFFSET_MS);
  const date = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
  return { date, hour: shifted.getUTCHours() };
}

export function toDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateValue(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getNextDays(
  count: number,
): { value: string; label: string; sub: string }[] {
  const today = fromDateValue(astanaNow().date);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + index,
    );
    const label =
      index === 0
        ? "Сегодня"
        : index === 1
          ? "Завтра"
          : date.toLocaleDateString("ru-RU", { weekday: "short" });
    return {
      value: toDateValue(date),
      label,
      sub: date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    };
  });
}

export type SlotState = "free" | "past" | "closed";

export interface TimeSlot {
  value: string;
  state: SlotState;
}

function toMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function isOpenAt(hours: WorkingHours, minuteOfDay: number): boolean {
  if (hours.is24h) {
    return true;
  }
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const minute = ((minuteOfDay % 1440) + 1440) % 1440;
  return open < close ? minute >= open && minute < close : minute >= open || minute < close;
}

export function fitsWorkingHours(hours: WorkingHours, startTime: string, duration: number): boolean {
  const start = toMinutes(startTime);
  return Array.from({ length: duration * 2 }, (_, index) => start + index * 30).every((minute) =>
    isOpenAt(hours, minute),
  );
}

export function getTimeSlots(dateValue: string, hours: WorkingHours, duration: number): TimeSlot[] {
  const now = astanaNow();
  const isToday = dateValue === now.date;
  return Array.from({ length: 24 }, (_, hour) => {
    const value = `${String(hour).padStart(2, "0")}:00`;
    let state: SlotState = "free";
    if (isToday && hour <= now.hour) {
      state = "past";
    } else if (!fitsWorkingHours(hours, value, duration)) {
      state = "closed";
    }
    return { value, state };
  });
}

export function addHours(time: string, hours: number): string {
  const [hour, minute] = time.split(":").map(Number);
  return `${String((hour + hours) % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function getTariffHours(tariff: Tariff, hourlyCount: number): number {
  return tariff.kind === "hourly" ? hourlyCount : (tariff.hours ?? 1);
}

export function calcTotal(
  tariff: Tariff,
  hourlyCount: number,
  seatsCount: number,
): number {
  const base =
    tariff.kind === "hourly" ? tariff.price * hourlyCount : tariff.price;
  return base * Math.max(seatsCount, 1);
}

export function isValidPhone(phone: string): boolean {
  return phone.replace(/\D/g, "").length === 11;
}

export function formatDateLong(value: string): string {
  return fromDateValue(value).toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
