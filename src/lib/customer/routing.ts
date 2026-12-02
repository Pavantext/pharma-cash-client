export const CUSTOMER_ROUTES = {
  home: "/wallet",
  login: "/wallet/login",
  pay: "/wallet/pay",
  me: "/wallet/me",
} as const;

/** Only same-app wallet paths after sign-in (never an external URL). */
export function safeWalletRedirect(
  target: string | null | undefined,
): string | null {
  if (!target) return null;
  if (!target.startsWith("/wallet") || target.startsWith("//")) return null;
  if (target.startsWith(CUSTOMER_ROUTES.login)) return null;
  return target;
}

// The landing page remembers who uses this device, so it can skip the question.
export const MODE_STORAGE_KEY = "pc.mode";
export type AppMode = "customer" | "staff";

export function isAppMode(value: unknown): value is AppMode {
  return value === "customer" || value === "staff";
}

export function homeForMode(mode: AppMode): string {
  return mode === "customer" ? CUSTOMER_ROUTES.home : "/staff";
}

/** Who this device belongs to, if they told us before. */
export function readMode(): AppMode | null {
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    return isAppMode(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function rememberMode(mode: AppMode): void {
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Private mode or storage full: we'll just ask again next time.
  }
}
