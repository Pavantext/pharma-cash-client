"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { RotateCcw, Undo2 } from "lucide-react";
import { useState } from "react";
import { LedgerRow } from "@/components/money/ledger-row";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { ChoiceChips } from "@/components/shared/choice-chips";
import { ConfirmSheet } from "@/components/shared/confirm-sheet";
import {
  EmptyState,
  FormAlert,
  SlipListSkeleton,
} from "@/components/shared/feedback";
import { TextInputField } from "@/components/shared/form-fields";
import { SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { useCancelGive, useReversePayment } from "@/hooks/counter/use-counter";
import { useLedger } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { LedgerEntryOut, LedgerKind } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { useI18n } from "@/providers/locale-provider";

const KINDS: LedgerKind[] = [
  "give",
  "redeem",
  "issue",
  "recall",
  "give_cancel",
  "redeem_reverse",
];
type KindFilter = LedgerKind | "all";

/** Every movement of PharmaCash, newest first, with undo / refund where allowed. */
export function LedgerSection() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const [kind, setKind] = useState<KindFilter>("all");
  const ledger = useLedger(kind === "all" ? {} : { kind });
  const [undoing, setUndoing] = useState<LedgerEntryOut | null>(null);
  const [refunding, setRefunding] = useState<LedgerEntryOut | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const cancel = useCancelGive();

  const entries = ledger.data?.pages.flatMap((page) => page.entries) ?? [];

  const actionFor = (entry: LedgerEntryOut) => {
    if (entry.kind === "give" && entry.cancellable && entry.lot_id) {
      return (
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
      );
    }
    if (entry.kind === "redeem" && entry.redemption_id && !entry.refunded) {
      return (
        <Button
          size="sm"
          variant="ghost"
          className="min-h-10"
          onPress={() => {
            setRefunding(entry);
            setRefundOpen(true);
          }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          {t.money.refund}
        </Button>
      );
    }
    return null;
  };

  return (
    <section aria-labelledby="ledger-title" className="flex flex-col gap-3">
      <SectionLabel className="mb-0">
        <span id="ledger-title">{t.money.ledgerTitle}</span>
      </SectionLabel>
      <ChoiceChips
        label={t.money.ledgerTitle}
        options={[
          { id: "all" as KindFilter, label: t.money.all },
          ...KINDS.map((id) => ({
            id: id as KindFilter,
            label: t.money.kinds[id],
          })),
        ]}
        value={kind}
        onChange={setKind}
      />
      {ledger.error ? (
        <FormAlert>{errorText(ledger.error)}</FormAlert>
      ) : ledger.isPending ? (
        <SlipListSkeleton rows={4} />
      ) : entries.length === 0 ? (
        <EmptyState title={t.money.noMovements} />
      ) : (
        <Slip className="px-4">
          <ul className="divide-y divide-rule">
            {entries.map((entry) => (
              <LedgerRow
                key={entry.id}
                entry={entry}
                action={actionFor(entry)}
              />
            ))}
          </ul>
        </Slip>
      )}
      {ledger.hasNextPage ? (
        <Button
          variant="secondary"
          className="min-h-12 self-center px-8"
          isDisabled={ledger.isFetchingNextPage}
          onPress={() => void ledger.fetchNextPage()}
        >
          {ledger.isFetchingNextPage ? (
            <Spinner size="sm" color="current" />
          ) : null}
          {t.money.loadMore}
        </Button>
      ) : null}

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
              <FormAlert className="mt-3">{errorText(cancel.error)}</FormAlert>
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
      {refunding ? (
        <RefundSheet
          key={refunding.id}
          entry={refunding}
          isOpen={refundOpen}
          onOpenChange={setRefundOpen}
        />
      ) : null}
    </section>
  );
}

function RefundSheet({
  entry,
  isOpen,
  onOpenChange,
}: {
  entry: LedgerEntryOut;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const reverse = useReversePayment();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();

  const submit = () => {
    if (reverse.isPending || !entry.redemption_id) return;
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      setError(t.validation.required);
      return;
    }
    reverse.mutate(
      { redemptionId: entry.redemption_id, reason: trimmed },
      {
        onSuccess: () => {
          toast.success(t.money.refunded);
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t.money.refundTitle}
      description={fmt(t.money.refundBody, {
        amount: formatRupees(entry.amount_paise),
      })}
      footer={
        <Button
          variant="danger"
          fullWidth
          className="min-h-[3.25rem]"
          isDisabled={reverse.isPending}
          onPress={submit}
        >
          {reverse.isPending ? <Spinner size="sm" color="current" /> : null}
          {t.money.refund}
        </Button>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <TextInputField
          label={t.money.reason}
          value={reason}
          onChange={(value) => {
            setReason(value);
            if (error) setError(undefined);
          }}
          error={error}
          maxLength={200}
          autoFocus
          isRequired
        />
        {reverse.error ? (
          <FormAlert>{errorText(reverse.error)}</FormAlert>
        ) : null}
      </div>
    </BottomSheet>
  );
}
