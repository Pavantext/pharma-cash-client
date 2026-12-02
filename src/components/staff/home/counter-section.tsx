"use client";

import { Gift, ScanLine, WalletMinimal } from "lucide-react";
import Link from "next/link";
import { useMyWallet } from "@/hooks/money/use-money";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";
import { softLinkClass } from "./link-styles";

/** The two counter jobs — give rupees, take a payment — and the employee's balance. */
export function CounterSection({ hasBranch }: { hasBranch: boolean }) {
  const { t } = useI18n();
  const wallet = useMyWallet();
  const balance = wallet.data ? formatRupees(wallet.data.balance_paise) : "…";

  return (
    <section
      aria-labelledby="counter-title"
      className="flex flex-col gap-3 animate-slip-in"
      style={{ animationDelay: "80ms" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 id="counter-title" className="eyebrow">
          {t.counter.title}
        </h2>
        <Link href={STAFF_ROUTES.wallet} className={softLinkClass}>
          <WalletMinimal size={17} aria-hidden="true" />
          {fmt(t.counter.balanceChip, { amount: balance })}
        </Link>
      </div>
      {hasBranch ? (
        <div className="grid grid-cols-2 gap-3">
          <Link
            href={STAFF_ROUTES.give}
            className="tap flex min-h-[8.5rem] flex-col justify-between gap-3 rounded-[1.25rem] bg-ink-green p-4 text-slip shadow-[0_12px_30px_-14px_rgba(14,75,59,0.6)] hover:bg-ink-green-hover"
          >
            <Gift size={30} aria-hidden="true" />
            <span>
              <span className="block font-display text-[1.4rem] leading-tight">
                {t.counter.give}
              </span>
              <span className="mt-0.5 block text-[0.88rem] text-slip/80">
                {t.counter.giveHint}
              </span>
            </span>
          </Link>
          <Link
            href={STAFF_ROUTES.collect}
            className="tap flex min-h-[8.5rem] flex-col justify-between gap-3 rounded-[1.25rem] border-2 border-seal/45 bg-seal-tint p-4 text-ink hover:border-seal"
          >
            <ScanLine size={30} className="text-seal" aria-hidden="true" />
            <span>
              <span className="block font-display text-[1.4rem] leading-tight">
                {t.counter.collect}
              </span>
              <span className="mt-0.5 block text-[0.88rem] text-ink-soft">
                {t.counter.collectHint}
              </span>
            </span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}
