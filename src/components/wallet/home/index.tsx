"use client";

import {
  ArrowRight,
  Clock3,
  Hourglass,
  type LucideIcon,
  Plus,
  RotateCcw,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/feedback";
import { SectionLabel } from "@/components/shared/page-header";
import { Slip, Ticket } from "@/components/shared/slip";
import { primaryLinkClass } from "@/components/staff/home/link-styles";
import { useSignedInCustomer } from "@/hooks/customer/use-customer";
import { useNow } from "@/hooks/shared/use-money-helpers";
import type { CustomerActivity } from "@/lib/api/types";
import { CUSTOMER_ROUTES } from "@/lib/customer/routing";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import {
  formatArrival,
  formatDay,
  formatDayTime,
  formatTimeLeft,
} from "@/lib/money/time";
import { firstName } from "@/lib/staff/people";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

const ACTIVITY: Record<
  CustomerActivity["kind"],
  { icon: LucideIcon; tone: string; sign: "+" | "−" }
> = {
  received: { icon: Plus, tone: "bg-leaf-tint text-leaf", sign: "+" },
  spent: {
    icon: ShoppingBag,
    tone: "bg-ink-green-tint text-ink-green",
    sign: "−",
  },
  cancelled: { icon: Undo2, tone: "bg-brick-tint text-brick", sign: "−" },
  refunded: { icon: RotateCcw, tone: "bg-leaf-tint text-leaf", sign: "+" },
};

/** The customer's wallet: what's ready, what's coming, what's expiring, and history. */
export function WalletHomeScreen() {
  const { t, intlLocale } = useI18n();
  const { customer, wallet } = useSignedInCustomer();
  const now = useNow(30_000);
  const greeting = customer.full_name
    ? fmt(t.wallet.hello, { name: firstName(customer.full_name) })
    : t.wallet.helloNoName;
  const isEmpty = wallet.lots.length === 0 && wallet.activity.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <Ticket
        className="animate-slip-in"
        headClassName="relative"
        head={
          <>
            <p className="eyebrow">{greeting}</p>
            <h1 className="mt-3 font-display text-[3.75rem] leading-none tracking-tight text-ink tabular-nums">
              {formatRupees(wallet.available_paise)}
            </h1>
            <p className="mt-2 text-[1.1rem] text-ink-soft">
              {t.wallet.readyToUse}
            </p>
          </>
        }
        stub={
          <Link
            href={CUSTOMER_ROUTES.pay}
            className={cn(primaryLinkClass, "w-full min-h-14 text-[1.05rem]")}
          >
            {t.wallet.payAtCounter}
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        }
      />

      {wallet.pending_paise > 0 && wallet.next_available_at ? (
        <Slip
          className="flex items-start gap-3 p-4 animate-slip-in"
          style={{ animationDelay: "60ms" }}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-seal-tint text-seal">
            <Clock3 size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[1.2rem] leading-snug text-ink text-pretty">
              {fmt(t.wallet.arriving, {
                amount: formatRupees(wallet.pending_paise),
                when: formatArrival(wallet.next_available_at, now, intlLocale),
              })}
            </p>
            {formatTimeLeft(wallet.next_available_at, now, intlLocale) ? (
              <p className="mt-0.5 text-[0.92rem] text-muted">
                {fmt(t.wallet.arrivingIn, {
                  time: formatTimeLeft(
                    wallet.next_available_at,
                    now,
                    intlLocale,
                  ),
                })}
              </p>
            ) : null}
          </div>
        </Slip>
      ) : null}

      {wallet.expiring_soon_paise > 0 && wallet.expiring_soon_at ? (
        <p className="flex items-start gap-3 rounded-2xl bg-brick-tint px-4 py-3 font-medium text-brick">
          <Hourglass size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          {fmt(t.wallet.expiringNote, {
            amount: formatRupees(wallet.expiring_soon_paise),
            date: formatDay(wallet.expiring_soon_at, intlLocale),
          })}
        </p>
      ) : null}

      {isEmpty ? (
        <EmptyState title={t.wallet.emptyTitle} hint={t.wallet.emptyHint} />
      ) : null}

      {wallet.lots.length > 0 ? (
        <section aria-labelledby="lots-title">
          <SectionLabel>
            <span id="lots-title">{t.wallet.yourRupees}</span>
          </SectionLabel>
          <Slip className="px-4">
            <ul className="divide-y divide-rule">
              {wallet.lots.map((lot) => (
                <li
                  key={lot.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[1.3rem] leading-tight text-ink tabular-nums">
                      {formatRupees(lot.remaining_paise)}
                    </p>
                    <p className="truncate text-[0.88rem] text-muted">
                      {fmt(t.wallet.fromBranch, { branch: lot.branch_name })}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "shrink-0 text-right text-[0.88rem] font-semibold",
                      lot.status === "pending" ? "text-seal" : "text-ink-soft",
                    )}
                  >
                    {lot.status === "pending"
                      ? fmt(t.wallet.arrives, {
                          date: formatDayTime(lot.available_at, intlLocale),
                        })
                      : fmt(t.wallet.expires, {
                          date: formatDay(lot.expires_at, intlLocale),
                        })}
                  </p>
                </li>
              ))}
            </ul>
          </Slip>
        </section>
      ) : null}

      {wallet.activity.length > 0 ? (
        <section aria-labelledby="activity-title">
          <SectionLabel>
            <span id="activity-title">{t.wallet.activity}</span>
          </SectionLabel>
          <Slip className="px-4">
            <ul className="divide-y divide-rule">
              {wallet.activity.map((item) => {
                const style = ACTIVITY[item.kind];
                const Icon = style.icon;
                return (
                  <li key={item.id} className="flex items-center gap-3 py-3.5">
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full",
                        style.tone,
                      )}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-ink">
                        {fmt(t.wallet[item.kind], { branch: item.branch_name })}
                      </p>
                      <p className="text-[0.85rem] text-muted">
                        {formatDayTime(item.at, intlLocale)}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-[1.15rem] text-ink tabular-nums">
                      {style.sign}
                      {formatRupees(item.amount_paise)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Slip>
        </section>
      ) : null}
    </div>
  );
}
