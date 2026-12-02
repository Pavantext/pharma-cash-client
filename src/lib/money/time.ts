/** 299 → "4:59" (code expiry countdowns). */
export function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

/** "1 Dec, 6:40 pm" in the user's language. */
export function formatDayTime(iso: string, intlLocale: string): string {
  return new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** "30 Dec" (expiry dates). */
export function formatDay(iso: string, intlLocale: string): string {
  return new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

/** Time left until `iso` as "23 hr 40 min" / "12 min", localized; "" once it's passed. */
export function formatTimeLeft(
  iso: string,
  now: number,
  intlLocale: string,
): string {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return "";
  const totalMinutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const unit = (value: number, kind: "hour" | "minute") =>
    new Intl.NumberFormat(intlLocale, {
      style: "unit",
      unit: kind,
      unitDisplay: "short",
    }).format(value);
  if (hours === 0) return unit(minutes, "minute");
  return minutes
    ? `${unit(hours, "hour")} ${unit(minutes, "minute")}`
    : unit(hours, "hour");
}

function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

/** When rupees arrive: "today, 6:40 pm" / "tomorrow, 6:40 pm" / "3 Dec, 6:40 pm". */
export function formatArrival(
  iso: string,
  now: number,
  intlLocale: string,
): string {
  const date = new Date(iso);
  const days = Math.round(
    (startOfDay(date) - startOfDay(new Date(now))) / 86_400_000,
  );
  if (days !== 0 && days !== 1) return formatDayTime(iso, intlLocale);
  const day = new Intl.RelativeTimeFormat(intlLocale, {
    numeric: "auto",
  }).format(days, "day");
  const time = new Intl.DateTimeFormat(intlLocale, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return `${day}, ${time}`;
}
