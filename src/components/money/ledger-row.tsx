"use client";

import { Gift, type LucideIcon, Send, ShoppingBag, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import type { LedgerEntryOut, LedgerKind } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { describeLedgerEntry, signedRupees } from "@/lib/money/ledger-text";
import { formatDayTime } from "@/lib/money/time";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

const KIND_STYLE: Record<LedgerKind, { icon: LucideIcon; tone: string }> = {
  issue: { icon: Send, tone: "bg-leaf-tint text-leaf" },
  recall: { icon: Undo2, tone: "bg-turmeric-tint text-turmeric" },
  give: { icon: Gift, tone: "bg-seal-tint text-seal" },
  give_cancel: { icon: Undo2, tone: "bg-brick-tint text-brick" },
  redeem: { icon: ShoppingBag, tone: "bg-ink-green-tint text-ink-green" },
  redeem_reverse: { icon: Undo2, tone: "bg-brick-tint text-brick" },
};

type LedgerRowProps = {
  entry: LedgerEntryOut;
  /** Staff wallet view: show +/− against the employee's balance and the balance after. */
  signed?: boolean;
  action?: ReactNode;
};

/** One movement of PharmaCash, written as a sentence. */
export function LedgerRow({ entry, signed = false, action }: LedgerRowProps) {
  const { t, intlLocale } = useI18n();
  const { icon: Icon, tone } = KIND_STYLE[entry.kind];

  return (
    <li className="flex gap-3 py-3.5">
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          tone,
        )}
      >
        <Icon size={19} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[0.98rem] leading-snug text-ink text-pretty">
            {describeLedgerEntry(entry, t)}
          </p>
          <p className="shrink-0 font-display text-[1.15rem] leading-tight text-ink tabular-nums">
            {signed ? signedRupees(entry) : formatRupees(entry.amount_paise)}
          </p>
        </div>
        <p className="mt-0.5 text-[0.85rem] text-muted">
          {formatDayTime(entry.created_at, intlLocale)}
          {signed && entry.staff_balance_after !== null
            ? ` · ${fmt(t.ledger.balanceAfter, { amount: formatRupees(entry.staff_balance_after) })}`
            : null}
        </p>
        {entry.note ? (
          <p className="mt-1 text-[0.88rem] text-ink-soft">
            {fmt(t.ledger.note, { note: entry.note })}
          </p>
        ) : null}
        {action ? <div className="mt-2 flex gap-2">{action}</div> : null}
      </div>
    </li>
  );
}
