"use client";

import { Segmented } from "@/components/shared/segmented";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useI18n } from "@/providers/locale-provider";

/** English / ಕನ್ನಡ / తెలుగు — each label written in its own script. */
export function LanguageSwitch({
  className,
  fullWidth,
  onChange,
}: {
  className?: string;
  fullWidth?: boolean;
  /** Also told about the change (e.g. to save it to the customer's profile). */
  onChange?: (locale: Locale) => void;
}) {
  const { locale, setLocale, t } = useI18n();
  return (
    <Segmented<Locale>
      label={t.language.label}
      value={locale}
      onChange={(next) => {
        setLocale(next);
        onChange?.(next);
      }}
      fullWidth={fullWidth}
      className={className}
      options={LOCALES.map((id) => ({ id, label: t.language[id] }))}
    />
  );
}
