"use client";

import { Button, Spinner } from "@heroui/react";
import { useState } from "react";
import { CodeField } from "@/components/money/code-field";
import { PinPad } from "@/components/money/pin-pad";
import { FormAlert } from "@/components/shared/feedback";
import { Slip } from "@/components/shared/slip";
import { usePhoneConfirm } from "@/hooks/counter/use-counter";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import {
  useRequestIds,
  useSecondsLeft,
} from "@/hooks/shared/use-money-helpers";
import type { PhoneRedeemStartOut, RedemptionOut } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatRupees } from "@/lib/money/format";
import { formatCountdown } from "@/lib/money/time";
import { haptic } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

const OTP_LENGTH = 6;
const PIN_LENGTH = 4;

type PhoneConfirmProps = {
  challenge: PhoneRedeemStartOut;
  /** When the code stops working (epoch ms). */
  deadline: number;
  amountPaise: number;
  onRestart: () => void;
  isRestarting: boolean;
  onCancel: () => void;
  onPaid: (redemption: RedemptionOut) => void;
};

/** The customer proves it's them: reads out the WhatsApp code, or types their PIN. */
export function PhoneConfirm({
  challenge,
  deadline,
  amountPaise,
  onRestart,
  isRestarting,
  onCancel,
  onPaid,
}: PhoneConfirmProps) {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const confirm = usePhoneConfirm();
  const requestIds = useRequestIds();
  const secondsLeft = useSecondsLeft(deadline);
  const [value, setValue] = useState("");
  const [error, setError] = useState<unknown>(null);

  const isPin = challenge.channel === "pin";
  const length = isPin ? PIN_LENGTH : OTP_LENGTH;
  const expired = secondsLeft === 0;
  const errorText = error ? toErrorText(error) : undefined;

  const submit = (entered: string) => {
    if (confirm.isPending || expired || entered.length !== length) return;
    const details = {
      challenge_id: challenge.challenge_id,
      ...(isPin ? { pin: entered } : { code: entered }),
    };
    setError(null);
    confirm.mutate(
      { ...details, request_id: requestIds.idFor(details) },
      {
        onSuccess: (redemption) => {
          requestIds.done();
          haptic([12, 50, 18]);
          onPaid(redemption);
        },
        onError: (failure) => {
          setError(failure);
          setValue("");
        },
      },
    );
  };

  return (
    <Slip className="flex flex-col gap-5 p-5 animate-slip-in">
      <p className="font-display text-[1.7rem] leading-tight text-ink">
        {fmt(t.counter.takeAction, { amount: formatRupees(amountPaise) })}
      </p>
      {isPin ? (
        <PinPad
          label={t.counter.customerPin}
          length={PIN_LENGTH}
          value={value}
          onChange={(next) => {
            setValue(next);
            if (error) setError(null);
          }}
          onComplete={submit}
          isDisabled={confirm.isPending || expired}
          error={errorText}
        />
      ) : (
        <>
          <p className="text-ink-soft text-pretty">{t.counter.codeSent}</p>
          <CodeField
            label={t.counter.customerCode}
            length={OTP_LENGTH}
            value={value}
            onChange={(next) => {
              setValue(next);
              if (error) setError(null);
            }}
            onComplete={submit}
            isInvalid={Boolean(error)}
            isDisabled={confirm.isPending || expired}
            autoFocus
          />
          {errorText ? <FormAlert>{errorText}</FormAlert> : null}
        </>
      )}

      {expired ? (
        <p role="alert" className="text-center font-medium text-brick">
          {t.counter.codeExpired}
        </p>
      ) : (
        <p className="text-center text-[0.95rem] text-muted tabular-nums">
          {fmt(t.counter.codeExpiresIn, { time: formatCountdown(secondsLeft) })}
        </p>
      )}

      {confirm.isPending ? (
        <div className="flex justify-center" aria-busy="true">
          <Spinner />
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        {!isPin && !expired ? (
          <Button
            variant="primary"
            fullWidth
            className="min-h-14 text-[1.05rem]"
            isDisabled={value.length !== OTP_LENGTH || confirm.isPending}
            onPress={() => submit(value)}
          >
            {t.counter.confirm}
          </Button>
        ) : null}
        {expired || error ? (
          <Button
            variant={expired ? "primary" : "secondary"}
            fullWidth
            className="min-h-12"
            isDisabled={isRestarting || confirm.isPending}
            onPress={onRestart}
          >
            {isRestarting ? <Spinner size="sm" color="current" /> : null}
            {t.counter.startAgain}
          </Button>
        ) : null}
        <Button
          variant="ghost"
          fullWidth
          className="min-h-12"
          isDisabled={confirm.isPending}
          onPress={onCancel}
        >
          {t.common.cancel}
        </Button>
      </div>
    </Slip>
  );
}
