"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import {
  EmptyState,
  FormAlert,
  SlipListSkeleton,
} from "@/components/shared/feedback";
import { TextInputField } from "@/components/shared/form-fields";
import { SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { StaffAvatar } from "@/components/shared/staff-avatar";
import { useMoveFloat, useStaffWallets } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useRequestIds } from "@/hooks/shared/use-money-helpers";
import type { StaffWalletOut } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees, parseRupees } from "@/lib/money/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type Direction = "issue" | "recall";
type Target = { direction: Direction; wallet: StaffWalletOut };

/** Each employee's PharmaCash balance, with send / take back. */
export function StaffBalancesSection() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const wallets = useStaffWallets();
  const [target, setTarget] = useState<Target | null>(null);
  const [open, setOpen] = useState(false);

  const openSheet = (direction: Direction, wallet: StaffWalletOut) => {
    setTarget({ direction, wallet });
    setOpen(true);
  };

  return (
    <section aria-labelledby="staff-balances-title">
      <SectionLabel>
        <span id="staff-balances-title">{t.money.staffTitle}</span>
      </SectionLabel>
      {wallets.error ? (
        <FormAlert>{errorText(wallets.error)}</FormAlert>
      ) : !wallets.data ? (
        <SlipListSkeleton rows={3} />
      ) : wallets.data.length === 0 ? (
        <EmptyState title={t.team.empty} />
      ) : (
        <Slip className="px-4">
          <ul className="divide-y divide-rule">
            {wallets.data.map((wallet) => (
              <li
                key={wallet.user.id}
                className={cn(
                  "flex flex-col gap-3 py-3.5",
                  !wallet.is_active && "opacity-60",
                )}
              >
                <div className="flex items-center gap-3">
                  <StaffAvatar
                    id={wallet.user.id}
                    name={wallet.user.full_name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">
                      {wallet.user.full_name}
                    </p>
                    <p className="truncate text-[0.85rem] text-muted">
                      {wallet.branches.map((b) => b.name).join(", ") ||
                        t.roles[wallet.user.role]}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-[1.35rem] text-ink tabular-nums">
                    {formatRupees(wallet.balance_paise)}
                  </p>
                </div>
                <div className="flex gap-2 pl-[3.75rem]">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="min-h-10 flex-1"
                    isDisabled={!wallet.is_active}
                    onPress={() => openSheet("issue", wallet)}
                  >
                    {t.money.send}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="min-h-10 flex-1"
                    isDisabled={wallet.balance_paise === 0}
                    onPress={() => openSheet("recall", wallet)}
                  >
                    {t.money.takeBack}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Slip>
      )}
      {target ? (
        <MoveSheet
          key={`${target.direction}-${target.wallet.user.id}`}
          target={target}
          isOpen={open}
          onOpenChange={setOpen}
        />
      ) : null}
    </section>
  );
}

function MoveSheet({
  target,
  isOpen,
  onOpenChange,
}: {
  target: Target;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const move = useMoveFloat(target.direction);
  const requestIds = useRequestIds();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();

  const { wallet, direction } = target;
  const name = wallet.user.full_name;
  const isIssue = direction === "issue";

  const submit = () => {
    if (move.isPending) return;
    const paise = parseRupees(amount);
    if (paise === null || paise < 100) {
      setError(t.validation.amount);
      return;
    }
    if (!isIssue && paise > wallet.balance_paise) {
      setError(fmt(t.money.moreThanTheyHave, { name }));
      return;
    }
    setError(undefined);
    const trimmedNote = note.trim();
    const details = {
      amount_paise: paise,
      ...(trimmedNote ? { note: trimmedNote } : {}),
    };
    move.mutate(
      {
        userId: wallet.user.id,
        payload: { ...details, request_id: requestIds.idFor(details) },
      },
      {
        onSuccess: () => {
          requestIds.done();
          toast.success(
            fmt(isIssue ? t.money.sent : t.money.takenBack, {
              amount: formatRupees(paise),
              name,
            }),
          );
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={fmt(isIssue ? t.money.sendTitle : t.money.takeBackTitle, { name })}
      description={fmt(t.money.takeBackHint, {
        name,
        amount: formatRupees(wallet.balance_paise),
      })}
      footer={
        <Button
          variant="primary"
          fullWidth
          className="min-h-[3.25rem]"
          isDisabled={move.isPending}
          onPress={submit}
        >
          {move.isPending ? <Spinner size="sm" color="current" /> : null}
          {isIssue ? t.money.send : t.money.takeBack}
          {parseRupees(amount)
            ? ` ${formatRupees(parseRupees(amount) ?? 0)}`
            : ""}
        </Button>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <TextInputField
          label={t.counter.amount}
          value={amount}
          onChange={(value) => {
            setAmount(value);
            if (error) setError(undefined);
          }}
          error={error}
          inputMode="decimal"
          placeholder="₹"
          maxLength={10}
          mono
          autoFocus
          isRequired
        />
        <TextInputField
          label={`${t.money.note} (${t.common.optional})`}
          value={note}
          onChange={setNote}
          maxLength={200}
        />
        {move.error ? <FormAlert>{errorText(move.error)}</FormAlert> : null}
      </div>
    </BottomSheet>
  );
}
