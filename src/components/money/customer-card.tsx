"use client";

import { Button } from "@heroui/react";
import { UserRound } from "lucide-react";
import { Slip } from "@/components/shared/slip";
import type { CustomerSummary } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { formatDay } from "@/lib/money/time";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

type CustomerCardProps = {
  /** null = this number has no wallet yet. */
  customer: CustomerSummary | null;
  /** Shown when the customer is new (we only know the number). */
  phone?: string;
  onChange?: () => void;
};

/** Who's at the counter: name, number and what's in their wallet. */
export function CustomerCard({ customer, phone, onChange }: CustomerCardProps) {
  const { t, intlLocale } = useI18n();
  const number = customer?.phone ?? phone;
  const shownNumber = number
    ? formatIndianMobile(number)
    : customer?.phone_masked;

  return (
    <Slip className="p-4 animate-slip-in">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink-green-tint text-ink-green">
          <UserRound size={24} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.35rem] leading-tight text-ink">
            {customer?.full_name || t.counter.newCustomer}
          </p>
          <p className="font-mono text-[0.9rem] tracking-wide text-ink-soft">
            {shownNumber}
          </p>
        </div>
        {onChange ? (
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11"
            onPress={onChange}
          >
            {t.counter.changeCustomer}
          </Button>
        ) : null}
      </div>
      {customer ? (
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-rule pt-3">
          <div>
            <dt className="eyebrow">{t.counter.available}</dt>
            <dd className="mt-1 font-display text-[1.5rem] leading-none text-ink-green tabular-nums">
              {formatRupees(customer.available_paise)}
            </dd>
          </div>
          <div>
            <dt className="eyebrow">{t.counter.arriving}</dt>
            <dd className="mt-1 font-display text-[1.5rem] leading-none text-ink-soft tabular-nums">
              {formatRupees(customer.pending_paise)}
            </dd>
          </div>
          {customer.expiring_soon_paise > 0 && customer.expiring_soon_at ? (
            <p className="col-span-2 rounded-xl bg-brick-tint px-3 py-2 text-[0.9rem] font-medium text-brick">
              {fmt(t.counter.expiringSoon, {
                amount: formatRupees(customer.expiring_soon_paise),
                date: formatDay(customer.expiring_soon_at, intlLocale),
              })}
            </p>
          ) : null}
        </dl>
      ) : (
        <p className="mt-3 border-t border-rule pt-3 text-[0.92rem] text-muted">
          {t.counter.newCustomerHint}
        </p>
      )}
    </Slip>
  );
}
