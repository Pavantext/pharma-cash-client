"use client";

import { Skeleton } from "@heroui/react";
import { useState } from "react";
import { FormAlert } from "@/components/shared/feedback";
import { SectionLabel } from "@/components/shared/page-header";
import { Segmented } from "@/components/shared/segmented";
import { Slip } from "@/components/shared/slip";
import { useReportSummary } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { useI18n } from "@/providers/locale-provider";

const PERIODS = ["7", "30", "90"] as const;
type Period = (typeof PERIODS)[number];

function Stat({
  label,
  value,
  extra,
  tone = "text-ink",
}: {
  label: string;
  value: string | null;
  extra?: string;
  tone?: string;
}) {
  return (
    <Slip className="flex min-h-[6.5rem] flex-col gap-1 p-4">
      <p className="text-[0.85rem] leading-tight text-muted">{label}</p>
      {value === null ? (
        <Skeleton className="mt-1 h-7 w-20 rounded-md" />
      ) : (
        <p
          className={`font-display text-[1.6rem] leading-tight tabular-nums ${tone}`}
        >
          {value}
        </p>
      )}
      {extra ? <p className="text-[0.82rem] text-ink-soft">{extra}</p> : null}
    </Slip>
  );
}

/** Totals for a period, then the same split by branch. */
export function SummarySection() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const [period, setPeriod] = useState<Period>("30");
  const report = useReportSummary(Number(period));
  const data = report.data;
  const rupees = (paise: number | undefined) =>
    paise === undefined ? null : formatRupees(paise);

  return (
    <section className="flex flex-col gap-4" aria-label={t.money.title}>
      <Segmented
        label={t.money.title}
        options={PERIODS.map((id) => ({
          id,
          label: fmt(t.money.days, { count: id }),
        }))}
        value={period}
        onChange={setPeriod}
        fullWidth
      />
      {report.error ? (
        <FormAlert>{errorText(report.error)}</FormAlert>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Stat
            label={t.money.withStaff}
            value={rupees(data?.staff_float_paise)}
          />
          <Stat
            label={t.money.inWallets}
            value={rupees(data?.customer_available_paise)}
            extra={
              data && data.customer_pending_paise > 0
                ? fmt(t.money.arriving, {
                    amount: formatRupees(data.customer_pending_paise),
                  })
                : undefined
            }
          />
          <Stat
            label={t.money.given}
            value={rupees(data?.given_paise)}
            tone="text-seal"
          />
          <Stat
            label={t.money.paid}
            value={rupees(data?.redeemed_paise)}
            tone="text-ink-green"
          />
          <Stat label={t.money.expired} value={rupees(data?.expired_paise)} />
          <Stat
            label={t.money.newCustomers}
            value={data ? String(data.customers_new) : null}
          />
        </div>
      )}
      {data && data.by_branch.length > 0 ? (
        <div>
          <SectionLabel>{t.money.byBranch}</SectionLabel>
          <Slip className="px-4">
            <ul className="divide-y divide-rule">
              {data.by_branch.map((row) => (
                <li
                  key={row.branch.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {row.branch.name}
                    </p>
                    <p className="truncate text-[0.85rem] text-muted">
                      {row.branch.area}
                    </p>
                  </div>
                  <div className="shrink-0 text-right text-[0.9rem] tabular-nums">
                    <p className="text-seal">
                      {fmt(t.money.givenShort, {
                        amount: formatRupees(row.given_paise),
                      })}
                    </p>
                    <p className="text-ink-green">
                      {fmt(t.money.paidShort, {
                        amount: formatRupees(row.redeemed_paise),
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Slip>
        </div>
      ) : null}
    </section>
  );
}
