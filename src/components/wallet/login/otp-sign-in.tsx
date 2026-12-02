"use client";

import { Button, Form, Spinner } from "@heroui/react";
import { MessageCircle } from "lucide-react";
import { type FormEvent, useState } from "react";
import { CodeField } from "@/components/money/code-field";
import { FormAlert } from "@/components/shared/feedback";
import { PhoneField } from "@/components/shared/form-fields";
import { useRequestOtp, useVerifyOtp } from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useSecondsLeft } from "@/hooks/shared/use-money-helpers";
import { fmt } from "@/lib/i18n";
import {
  formatIndianMobile,
  normalizeIndianMobile,
} from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

type Challenge = { id: string; phone: string; resendAt: number };

/** Mobile number → 6-digit code on WhatsApp → signed in. */
export function OtpSignIn({ otpLength }: { otpLength: number }) {
  const { t, locale } = useI18n();
  const toErrorText = useErrorMessage();
  const request = useRequestOtp();
  const verify = useVerifyOtp();
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string>();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<unknown>(null);
  const resendIn = useSecondsLeft(challenge?.resendAt ?? null);

  const send = (normalized: string) =>
    request.mutate(
      { phone: normalized, locale },
      {
        onSuccess: (out) => {
          setChallenge({
            id: out.challenge_id,
            phone: normalized,
            resendAt: Date.now() + out.resend_in * 1000,
          });
          setCode("");
          setError(null);
        },
        onError: setError,
      },
    );

  const onSubmitPhone = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.isPending) return;
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) {
      setPhoneError(t.validation.phone);
      return;
    }
    setPhoneError(undefined);
    setError(null);
    send(normalized);
  };

  const submitCode = (value: string) => {
    if (!challenge || verify.isPending || value.length !== otpLength) return;
    setError(null);
    verify.mutate(
      { challengeId: challenge.id, code: value, locale },
      {
        onError: (failure) => {
          setError(failure);
          setCode("");
        },
      },
    );
  };

  if (!challenge) {
    return (
      <Form
        onSubmit={onSubmitPhone}
        validationBehavior="aria"
        className="flex flex-col gap-4"
      >
        <PhoneField
          label={t.wallet.phone}
          value={phone}
          onChange={(value) => {
            setPhone(value);
            if (phoneError) setPhoneError(undefined);
          }}
          error={phoneError}
          placeholder={t.login.phonePlaceholder}
          autoFocus
          isRequired
        />
        <div aria-live="polite">
          {error ? <FormAlert>{toErrorText(error)}</FormAlert> : null}
        </div>
        <Button
          type="submit"
          variant="primary"
          fullWidth
          isDisabled={request.isPending}
          className="min-h-[3.25rem] text-[1.05rem]"
        >
          {request.isPending ? (
            <Spinner size="sm" color="current" />
          ) : (
            <MessageCircle size={20} aria-hidden="true" />
          )}
          {t.wallet.sendCode}
        </Button>
      </Form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="font-display text-[1.5rem] leading-tight text-ink">
          {t.wallet.codeTitle}
        </p>
        <p className="mt-1 text-muted text-pretty">
          {fmt(t.wallet.codeSentTo, {
            phone: formatIndianMobile(challenge.phone),
          })}
        </p>
      </div>
      <CodeField
        label={t.wallet.code}
        length={otpLength}
        value={code}
        onChange={(value) => {
          setCode(value);
          if (error) setError(null);
        }}
        onComplete={submitCode}
        isInvalid={Boolean(error)}
        isDisabled={verify.isPending}
        autoFocus
      />
      <div aria-live="polite">
        {error ? <FormAlert>{toErrorText(error)}</FormAlert> : null}
      </div>
      <Button
        variant="primary"
        fullWidth
        isDisabled={code.length !== otpLength || verify.isPending}
        className="min-h-[3.25rem] text-[1.05rem]"
        onPress={() => submitCode(code)}
      >
        {verify.isPending ? <Spinner size="sm" color="current" /> : null}
        {t.wallet.verify}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          className="min-h-11"
          onPress={() => {
            setChallenge(null);
            setError(null);
          }}
        >
          {t.wallet.changeNumber}
        </Button>
        {resendIn > 0 ? (
          <span className="px-3 text-[0.92rem] text-muted tabular-nums">
            {fmt(t.wallet.resendIn, { seconds: resendIn })}
          </span>
        ) : (
          <Button
            variant="ghost"
            className="min-h-11"
            isDisabled={request.isPending}
            onPress={() => send(challenge.phone)}
          >
            {t.wallet.resend}
          </Button>
        )}
      </div>
    </div>
  );
}
