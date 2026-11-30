import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Short haptic tap on Android (iOS Safari ignores it). */
export function haptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

/** Only allow same-app paths after sign-in (never an external URL). */
export function safeRedirect(target: string | null | undefined): string | null {
  if (!target) return null;
  if (!target.startsWith("/staff") || target.startsWith("//")) return null;
  if (target.startsWith("/staff/login")) return null;
  return target;
}
