export type GreetingPeriod = "morning" | "afternoon" | "evening";

export function greetingPeriod(date: Date): GreetingPeriod {
  const hour = date.getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

/** Up to two initials; works for Kannada/Telugu names too (first grapheme). */
export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const pick = (word: string | undefined) =>
    word
      ? (Array.from(new Intl.Segmenter().segment(word))[0]?.segment ?? "")
      : "";
  const first = pick(parts[0]);
  const last = parts.length > 1 ? pick(parts[parts.length - 1]) : "";
  return (first + last).toUpperCase();
}

/** Ink colours for avatar stamps, picked stably from an id. */
export const STAMP_TONES = [
  "ink-green",
  "seal",
  "leaf",
  "brick",
  "turmeric",
] as const;
export type StampTone = (typeof STAMP_TONES)[number];

export function stampTone(id: string): StampTone {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return STAMP_TONES[hash % STAMP_TONES.length] ?? "ink-green";
}

export function isLocked(lockedUntil: string | null, now: Date): boolean {
  return lockedUntil !== null && new Date(lockedUntil) > now;
}
