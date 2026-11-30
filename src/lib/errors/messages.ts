import { ApiClientError } from "@/lib/api/client";
import type { Messages } from "@/lib/i18n";

const SESSION_ENDED_CODES = new Set([
  "session_revoked",
  "session_expired",
  "invalid_refresh_token",
  "missing_refresh_token",
  "refresh_token_reused",
  "token_expired",
  "invalid_token",
  "not_authenticated",
]);

const GOOGLE_FAILURE_CODES = new Set([
  "invalid_google_token",
  "google_not_configured",
]);

type ErrorKey = keyof Messages["errors"];

function isErrorKey(t: Messages, code: string): code is ErrorKey {
  return code in t.errors;
}

/** User-facing text for any failure, in the current language. */
export function errorMessage(error: unknown, t: Messages): string {
  if (!(error instanceof ApiClientError)) return t.errors.generic;
  const { code, statusCode } = error;

  if (statusCode === 0 || statusCode === 408 || code === "network") {
    return t.errors.network;
  }
  if (code) {
    if (isErrorKey(t, code)) return t.errors[code];
    if (SESSION_ENDED_CODES.has(code)) return t.errors.session_ended;
    if (GOOGLE_FAILURE_CODES.has(code)) return t.errors.google_failed;
  }
  if (statusCode === 404) return t.errors.not_found;
  if (statusCode === 422) return t.errors.validation_error;
  if (statusCode === 429) return t.errors.rate_limited;
  return t.errors.generic;
}
