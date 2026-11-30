"use client";

import { errorMessage } from "@/lib/errors/messages";
import { useI18n } from "@/providers/locale-provider";

/** Turns any API failure into text in the current language. */
export function useErrorMessage(): (error: unknown) => string {
  const { t } = useI18n();
  return (error: unknown) => errorMessage(error, t);
}
