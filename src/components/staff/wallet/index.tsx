"use client";

import { Button, toast } from "@heroui/react";
import { Gift, ScanLine, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LedgerRow } from "@/components/money/ledger-row";
import { ConfirmSheet } from "@/components/shared/confirm-sheet";
import {
  EmptyState,
  FormAlert,
  ScreenMessage,
  SlipListSkeleton,
} from "@/components/shared/feedback";
import { PageHeader, SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { softLinkClass } from "@/components/staff/home/link-styles";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useCancelGive } from "@/hooks/counter/use-counter";
import { useMyWallet } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { LedgerEntryOut } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";

/** The employee's own PharmaCash balance and what moved it. */
export function StaffWalletScreen() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const { active_branch } = useStaffSession();
  const wallet = useMyWallet();
  const cancel = useCancelGive();
  const [undoing, setUndoing] = useState<LedgerEntryOut | null>(null);

  if (wallet.isError && !wallet.data) {
    return (
      <ScreenMessage
        title={t.errors.generic}
        body={toErrorText(wallet.error)}
        onRetry={() => void wallet.refetch()}
        retryLabel={t.common.retry}
      />
    );
  }

  const data = wallet.data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t.counter.title}
        title={t.myWallet.title}
        subtitle={t.myWallet.subtitle}
      />

      <Slip variant="ink" className="p-6 animate-slip-in">
        <p className="font-mono text-[0.75rem] font-semibold tracking-[0.16em] text-slip/75 uppercase">
          {t.myWallet.title}
        </p>
        <p className="mt-2 font-display text-[3.2rem] leading-none tabular-nums">
          {data ? formatRupees(data.balance_paise) : "—"}
        </p>
        {data ? (
          <p className="mt-3 text-[0.92rem] text-slip/80 text-pretty">
            {fmt(t.myWallet.rules, {
              hours: data.hold_hours,
              days: data.expiry_days,
            })}
            {data.max_give_paise !== null
              ? ` ${fmt(t.counter.maxPerGive, { amount: formatRupees(data.max_give_paise) })}.`
              : null}
          </p>
        ) : null}
      </Slip>

      {active_branch ? (
        <div className="grid grid-cols-2 gap-3">
          <Link href={STAFF_ROUTES.give} className={softLinkClass}>
            <Gift size={18} aria-hidden="true" />
            {t.counter.give}
          </Link>
          <Link href={STAFF_ROUTES.collect} className={softLinkClass}>
            <ScanLine size={18} aria-hidden="true" />
            {t.counter.collect}
          </Link>
        </div>
      ) : null}

      <section className="flex flex-col gap-3">
        <SectionLabel className="mb-0">{t.myWallet.recent}</SectionLabel>
        {!data ? (
          <SlipListSkeleton rows={3} />
        ) : data.recent.length === 0 ? (
          <EmptyState title={t.myWallet.empty} hint={t.myWallet.emptyHint} />
        ) : (
          <Slip className="px-4">
            <ul className="divide-y divide-rule">
              {data.recent.map((entry) => (
                <LedgerRow
                  key={entry.id}
                  entry={entry}
                  signed
                  action={
                    entry.cancellable && entry.lot_id ? (
                      <Button
                        size="sm"
                        variant="danger-soft"
                        className="min-h-10"
                        onPress={() => {
                          cancel.reset();
                          setUndoing(entry);
                        }}
                      >
                        <Undo2 size={16} aria-hidden="true" />
                        {t.counter.undo}
                      </Button>
                    ) : null
                  }
                />
              ))}
            </ul>
          </Slip>
        )}
      </section>

      <ConfirmSheet
        isOpen={undoing !== null}
        onOpenChange={(open) => {
          if (!open) setUndoing(null);
        }}
        title={t.counter.undoTitle}
        body={
          <>
            {undoing
              ? fmt(t.counter.undoBody, {
                  amount: formatRupees(undoing.amount_paise),
                })
              : null}
            {cancel.error ? (
              <FormAlert className="mt-3">
                {toErrorText(cancel.error)}
              </FormAlert>
            ) : null}
          </>
        }
        confirmLabel={t.counter.undo}
        isPending={cancel.isPending}
        onConfirm={() => {
          if (!undoing?.lot_id) return;
          cancel.mutate(undoing.lot_id, {
            onSuccess: (result) => {
              setUndoing(null);
              toast.success(
                fmt(t.counter.undone, {
                  amount: formatRupees(result.credit.amount_paise),
                }),
              );
            },
          });
        }}
      />
    </div>
  );
}
