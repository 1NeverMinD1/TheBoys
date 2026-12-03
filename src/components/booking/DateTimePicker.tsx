import type { TimeSlot } from "@/lib/booking";

interface DateTimePickerProps {
  days: { value: string; label: string; sub: string }[];
  date: string;
  slots: TimeSlot[];
  startTime: string | null;
  fixedTime: string | null;
  workingHoursLabel: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
}

export function DateTimePicker({
  days,
  date,
  slots,
  startTime,
  fixedTime,
  workingHoursLabel,
  onDateChange,
  onTimeChange,
}: DateTimePickerProps) {
  const hasFree = slots.some((slot) => slot.state === "free");

  return (
    <div className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {days.map((day) => {
          const active = day.value === date;
          return (
            <button
              key={day.value}
              type="button"
              onClick={() => onDateChange(day.value)}
              className={`w-20 shrink-0 rounded-xl border py-2.5 text-center transition ${
                active
                  ? "border-violet-500 bg-violet-600/15"
                  : "border-neutral-800 bg-neutral-950 hover:border-neutral-600"
              }`}
            >
              <span className="block text-sm font-semibold capitalize">
                {day.label}
              </span>
              <span className="block text-xs text-neutral-500">{day.sub}</span>
            </button>
          );
        })}
      </div>

      {fixedTime ? (
        <p className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-sm text-neutral-300">
          Ночной тариф начинается в{" "}
          <span className="font-semibold text-white">{fixedTime}</span>
        </p>
      ) : !hasFree ? (
        <p className="rounded-xl border border-dashed border-neutral-800 p-4 text-center text-sm text-neutral-400">
          На этот день свободного времени нет, выбери другой день или меньше часов
        </p>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {slots.map((slot) => {
              const active = slot.value === startTime;
              let stateClass =
                "border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-600";
              if (active) {
                stateClass = "border-violet-400 bg-violet-600 text-white";
              } else if (slot.state === "closed") {
                stateClass = "border-dashed border-neutral-800 text-neutral-700 line-through";
              } else if (slot.state === "past") {
                stateClass = "border-neutral-900 text-neutral-700";
              }
              return (
                <button
                  key={slot.value}
                  type="button"
                  disabled={slot.state !== "free"}
                  title={slot.state === "closed" ? "Клуб в это время закрыт" : undefined}
                  onClick={() => onTimeChange(slot.value)}
                  className={`rounded-lg border py-2 text-sm font-medium transition disabled:cursor-not-allowed ${stateClass}`}
                >
                  {slot.value}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-neutral-500">
            Клуб работает: {workingHoursLabel}. Зачёркнуто время, когда бронь не помещается в часы работы
          </p>
        </>
      )}
    </div>
  );
}
