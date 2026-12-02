"use client";

import { Skeleton } from "@heroui/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FormAlert } from "@/components/shared/feedback";
import { Slip } from "@/components/shared/slip";
import { useReportSummary } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { formatRupees } from "@/lib/money/format";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";
import { textLinkClass } from "./link-styles";

/** Owner view: PharmaCash given, paid and waiting in wallets over the last 30 days. */
export function MoneyGlanceSection() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const report = useReportSummary(30);
  const data = report.data;

  const stats = [
    { label: t.money.given, value: data?.given_paise },
    { label: t.money.paid, value: data?.redeemed_paise },
    { label: t.money.inWallets, value: data?.customer_available_paise },
  ];

  return (
    <section aria-labelledby="money-glance-title">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 id="money-glance-title" className="eyebrow">
          {t.money.monthTitle}
        </h2>
        <Link href={STAFF_ROUTES.money} className={textLinkClass}>
          {t.money.openMoney}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {report.error ? (
        <FormAlert>{errorText(report.error)}</FormAlert>
      ) : (
        <Slip className="grid grid-cols-3 divide-x divide-rule py-4 animate-slip-in">
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 px-3 first:pl-4 last:pr-4">
              <p className="text-[0.8rem] leading-tight text-muted">
                {stat.label}
              </p>
              {stat.value === undefined ? (
                <Skeleton className="mt-2 h-6 w-16 rounded-md" />
              ) : (
                <p className="mt-1 truncate font-display text-[1.35rem] leading-tight text-ink tabular-nums">
                  {formatRupees(stat.value)}
                </p>
              )}
            </div>
          ))}
        </Slip>
      )}
    </section>
  );
}
