"use client";

import { Segmented } from "@/components/shared/segmented";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useI18n } from "@/providers/locale-provider";

/** English / ಕನ್ನಡ / తెలుగు — each label written in its own script. */
export function LanguageSwitch({
  className,
  fullWidth,
}: {
  className?: string;
  fullWidth?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();
  return (
    <Segmented<Locale>
      label={t.language.label}
      value={locale}
      onChange={setLocale}
      fullWidth={fullWidth}
      className={className}
      options={LOCALES.map((id) => ({ id, label: t.language[id] }))}
    />
  );
}
