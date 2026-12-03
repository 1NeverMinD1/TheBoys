export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function seatsLabel(numbers: number[], isRoom = false): string {
  if (isRoom) {
    return "вся комната";
  }
  return numbers.length > 0 ? numbers.map((number) => `№${number}`).join(", ") : "—";
}
