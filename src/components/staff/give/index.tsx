"use client";

import { Button, Form, Spinner, toast } from "@heroui/react";
import { ArrowRight, KeyRound, Undo2 } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { AmountPicker } from "@/components/money/amount-picker";
import { CustomerCard } from "@/components/money/customer-card";
import { StampTicket } from "@/components/money/stamp-ticket";
import { ConfirmSheet } from "@/components/shared/confirm-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { PhoneField, TextInputField } from "@/components/shared/form-fields";
import { Slip } from "@/components/shared/slip";
import { softLinkClass } from "@/components/staff/home/link-styles";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import {
  useActivationCode,
  useCancelGive,
  useCustomerLookup,
  useGive,
} from "@/hooks/counter/use-counter";
import { useMyWallet } from "@/hooks/money/use-money";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useNow, useRequestIds } from "@/hooks/shared/use-money-helpers";
import type { CustomerLookupOut, GiveOut } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { formatDay, formatDayTime } from "@/lib/money/time";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn, haptic } from "@/lib/utils";
import {
  formatIndianMobile,
  normalizeIndianMobile,
} from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { CounterFrame, NeedBranch } from "../counter/frame";
import { AppCodeSheet } from "./app-code-sheet";

const PRESETS = [1000, 2000, 5000, 10000, 20000];

type Found = { phone: string; result: CustomerLookupOut };

export function GiveScreen() {
  const { t } = useI18n();
  const { active_branch } = useStaffSession();
  return (
    <CounterFrame title={t.counter.giveTitle} subtitle={t.counter.giveSubtitle}>
      {active_branch ? <GiveFlow /> : <NeedBranch />}
    </CounterFrame>
  );
}

function GiveFlow() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const wallet = useMyWallet();
  const lookup = useCustomerLookup();
  const give = useGive();
  const requestIds = useRequestIds();

  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string>();
  const [found, setFound] = useState<Found | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [amount, setAmount] = useState<number | null>(null);
  const [amountError, setAmountError] = useState<string>();
  const [serverError, setServerError] = useState<unknown>(null);
  const [given, setGiven] = useState<{ found: Found; out: GiveOut } | null>(
    null,
  );

  const balance = wallet.data?.balance_paise ?? 0;
  const maxGive = wallet.data?.max_give_paise ?? null;

  const amountProblem = (value: number | null): string | undefined => {
    if (value === null || value < 100) return t.validation.amount;
    if (wallet.data && value > balance) return t.counter.overBalance;
    if (maxGive !== null && value > maxGive) return t.counter.overMax;
    return undefined;
  };

  const startOver = (keepPhone: string | null) => {
    setGiven(null);
    setFound(null);
    setPhone(keepPhone ? keepPhone.replace(/^\+91/, "") : "");
    setName("");
    setAmount(null);
    setAmountError(undefined);
    setServerError(null);
    lookup.reset();
  };

  const onFind = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lookup.isPending) return;
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) {
      setPhoneError(t.validation.phone);
      return;
    }
    setPhoneError(undefined);
    setServerError(null);
    lookup.mutate(normalized, {
      onSuccess: (result) => {
        setFound({ phone: normalized, result });
        setAmount(null);
        setAmountError(undefined);
      },
      onError: setServerError,
    });
  };

  const onGive = () => {
    if (!found || give.isPending) return;
    const problem = amountProblem(amount);
    if (problem || amount === null) {
      setAmountError(problem);
      return;
    }
    const trimmed = name.trim();
    if (!found.result.customer && trimmed && trimmed.length < 2) {
      setNameError(t.validation.name);
      return;
    }
    const details = {
      phone: found.phone,
      amount_paise: amount,
      ...(!found.result.customer && trimmed ? { customer_name: trimmed } : {}),
    };
    setServerError(null);
    give.mutate(
      { ...details, request_id: requestIds.idFor(details) },
      {
        onSuccess: (out) => {
          requestIds.done();
          haptic([12, 50, 18]);
          setGiven({ found, out });
        },
        onError: setServerError,
      },
    );
  };

  if (given) {
    return (
      <GivenTicket
        found={given.found}
        out={given.out}
        onAnother={() => startOver(null)}
        onUndone={() => startOver(given.found.phone)}
      />
    );
  }

  if (!found) {
    return (
      <Slip className="p-5 animate-slip-in">
        <Form
          onSubmit={onFind}
          validationBehavior="aria"
          className="flex flex-col gap-4"
        >
          <PhoneField
            label={t.counter.customerPhone}
            value={phone}
            onChange={(value) => {
              setPhone(value);
              if (phoneError) setPhoneError(undefined);
            }}
            error={phoneError}
            autoFocus
            isRequired
          />
          <div aria-live="polite">
            {serverError ? (
              <FormAlert>{toErrorText(serverError)}</FormAlert>
            ) : null}
          </div>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isDisabled={lookup.isPending}
            className="min-h-[3.25rem] text-[1.05rem]"
          >
            {lookup.isPending ? <Spinner size="sm" color="current" /> : null}
            {t.counter.find}
            {lookup.isPending ? null : <ArrowRight size={20} />}
          </Button>
        </Form>
      </Slip>
    );
  }

  const hint = [
    wallet.data
      ? fmt(t.counter.yourBalance, { amount: formatRupees(balance) })
      : null,
    maxGive !== null
      ? fmt(t.counter.maxPerGive, { amount: formatRupees(maxGive) })
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const liveProblem =
    amount === null ? undefined : (amountError ?? amountProblem(amount));
  const noBalance = wallet.isSuccess && balance === 0;

  return (
    <div className="flex flex-col gap-4">
      <CustomerCard
        customer={found.result.customer}
        phone={found.phone}
        onChange={() => startOver(found.phone)}
      />
      {!found.result.customer ? (
        <TextInputField
          label={`${t.counter.customerName} (${t.common.optional})`}
          value={name}
          onChange={(value) => {
            setName(value);
            if (nameError) setNameError(undefined);
          }}
          error={nameError}
          autoCapitalize="words"
          autoComplete="off"
          maxLength={120}
        />
      ) : null}
      {noBalance ? (
        <Slip variant="dashed" className="p-4 text-ink-soft">
          {t.counter.noBalance}
        </Slip>
      ) : (
        <Slip className="p-5">
          <AmountPicker
            label={t.counter.amount}
            value={amount}
            onChange={(value) => {
              setAmount(value);
              setAmountError(undefined);
            }}
            presets={PRESETS}
            error={liveProblem}
            hint={hint}
            isDisabled={give.isPending}
          />
        </Slip>
      )}
      <div aria-live="polite">
        {serverError ? <FormAlert>{toErrorText(serverError)}</FormAlert> : null}
      </div>
      <Button
        variant="primary"
        fullWidth
        onPress={onGive}
        isDisabled={
          give.isPending || noBalance || amount === null || Boolean(liveProblem)
        }
        className="min-h-14 text-[1.1rem]"
      >
        {give.isPending ? <Spinner size="sm" color="current" /> : null}
        {fmt(t.counter.giveAction, { amount: formatRupees(amount ?? 0) })}
      </Button>
    </div>
  );
}

function GivenTicket({
  found,
  out,
  onAnother,
  onUndone,
}: {
  found: Found;
  out: GiveOut;
  onAnother: () => void;
  onUndone: () => void;
}) {
  const { t, intlLocale } = useI18n();
  const toErrorText = useErrorMessage();
  const now = useNow(15_000);
  const cancel = useCancelGive();
  const activation = useActivationCode();
  const [undoOpen, setUndoOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  const { credit, customer } = out;
  const amount = formatRupees(credit.amount_paise);
  const displayName = customer.full_name || formatIndianMobile(found.phone);
  const canUndo =
    !credit.cancelled_at && new Date(credit.available_at).getTime() > now;
  const canSendCode = found.result.activation_enabled && !customer.activated;

  const requestCode = () =>
    activation.mutate({
      phone: found.phone,
      name: customer.full_name ?? undefined,
    });

  return (
    <>
      <StampTicket
        stamp={t.counter.given}
        at={credit.created_at}
        title={fmt(t.counter.givenFor, { amount, name: displayName })}
        lines={[
          fmt(t.counter.usableFrom, {
            date: formatDayTime(credit.available_at, intlLocale),
          }),
          fmt(t.counter.expiresOn, {
            date: formatDay(credit.expires_at, intlLocale),
          }),
        ]}
        actions={
          <>
            <Button
              variant="primary"
              fullWidth
              onPress={onAnother}
              className="min-h-[3.25rem]"
            >
              {t.counter.giveAnother}
            </Button>
            {canSendCode || canUndo ? (
              <div className="grid grid-cols-2 gap-2">
                {canSendCode ? (
                  <Button
                    variant="secondary"
                    className="min-h-12"
                    onPress={() => {
                      setCodeOpen(true);
                      if (!activation.data) requestCode();
                    }}
                  >
                    <KeyRound size={18} aria-hidden="true" />
                    {t.counter.appCode}
                  </Button>
                ) : null}
                {canUndo ? (
                  <Button
                    variant="danger-soft"
                    className={cn("min-h-12", !canSendCode && "col-span-2")}
                    onPress={() => setUndoOpen(true)}
                  >
                    <Undo2 size={18} aria-hidden="true" />
                    {t.counter.undo}
                  </Button>
                ) : null}
              </div>
            ) : null}
            <Link
              href={STAFF_ROUTES.home}
              className={cn(softLinkClass, "min-h-12 w-full")}
            >
              {t.counter.done}
            </Link>
          </>
        }
      />
      <ConfirmSheet
        isOpen={undoOpen}
        onOpenChange={setUndoOpen}
        title={t.counter.undoTitle}
        body={
          <>
            {fmt(t.counter.undoBody, { amount })}
            {cancel.error ? (
              <FormAlert className="mt-3">
                {toErrorText(cancel.error)}
              </FormAlert>
            ) : null}
          </>
        }
        confirmLabel={t.counter.undo}
        isPending={cancel.isPending}
        onConfirm={() =>
          cancel.mutate(credit.id, {
            onSuccess: (result) => {
              setUndoOpen(false);
              toast.success(
                fmt(t.counter.undone, {
                  amount: formatRupees(result.credit.amount_paise),
                }),
              );
              onUndone();
            },
          })
        }
      />
      {canSendCode ? (
        <AppCodeSheet
          isOpen={codeOpen}
          onOpenChange={setCodeOpen}
          phone={found.phone}
          name={displayName}
          result={activation.data}
          isPending={activation.isPending}
          error={activation.error}
          onRetry={requestCode}
        />
      ) : null}
    </>
  );
}
