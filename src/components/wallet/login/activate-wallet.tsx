"use client";

import { Button, Form, Spinner } from "@heroui/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import { PinPad } from "@/components/money/pin-pad";
import { PhoneField, TextInputField } from "@/components/shared/form-fields";
import { useActivate } from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { ApiClientError } from "@/lib/api/client";
import { normalizeIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

type Step = "details" | "pin" | "confirm";

const CODE_PROBLEMS = new Set([
  "activation_invalid",
  "activation_expired",
  "customer_not_found",
]);

/** First time: number + the code from the pharmacy, then choose a PIN (typed twice). */
export function ActivateWallet({ pinLength }: { pinLength: number }) {
  const { t, locale } = useI18n();
  const toErrorText = useErrorMessage();
  const activate = useActivate();
  const [step, setStep] = useState<Step>("details");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    phone?: string;
    code?: string;
  }>({});
  const [normalized, setNormalized] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string>();

  const onNext = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = normalizeIndianMobile(phone);
    const cleanCode = code.replace(/[^0-9a-z]/gi, "");
    const errors = {
      phone: value ? undefined : t.validation.phone,
      code:
        cleanCode.length >= 4 && cleanCode.length <= 12
          ? undefined
          : t.validation.code,
    };
    setFieldErrors(errors);
    if (!value || errors.code) return;
    setNormalized(value);
    setError(undefined);
    setStep("pin");
  };

  const finish = (entered: string) => {
    if (entered !== pin) {
      setError(t.wallet.pinsDontMatch);
      setPin("");
      setConfirmPin("");
      setStep("pin");
      return;
    }
    setError(undefined);
    activate.mutate(
      { phone: normalized, code: code.trim().toUpperCase(), pin, locale },
      {
        onError: (failure) => {
          const text = toErrorText(failure);
          setPin("");
          setConfirmPin("");
          if (
            failure instanceof ApiClientError &&
            CODE_PROBLEMS.has(failure.code ?? "")
          ) {
            setStep("details");
            setFieldErrors({ code: text });
          } else {
            setStep("pin");
            setError(text);
          }
        },
      },
    );
  };

  if (step === "details") {
    return (
      <Form
        onSubmit={onNext}
        validationBehavior="aria"
        className="flex flex-col gap-4"
      >
        <div>
          <p className="font-display text-[1.5rem] leading-tight text-ink">
            {t.wallet.activateTitle}
          </p>
          <p className="mt-1 text-muted text-pretty">{t.wallet.activateHint}</p>
        </div>
        <PhoneField
          label={t.wallet.phone}
          value={phone}
          onChange={(value) => {
            setPhone(value);
            setFieldErrors((e) => ({ ...e, phone: undefined }));
          }}
          error={fieldErrors.phone}
          placeholder={t.login.phonePlaceholder}
          autoFocus
          isRequired
        />
        <TextInputField
          label={t.wallet.activationCode}
          value={code}
          onChange={(value) => {
            setCode(value);
            setFieldErrors((e) => ({ ...e, code: undefined }));
          }}
          error={fieldErrors.code}
          placeholder="XXXX-XXXX"
          autoCapitalize="characters"
          autoComplete="one-time-code"
          maxLength={14}
          mono
          isRequired
        />
        <Button
          type="submit"
          variant="primary"
          fullWidth
          className="min-h-[3.25rem] text-[1.05rem]"
        >
          {t.wallet.next}
          <ArrowRight size={20} aria-hidden="true" />
        </Button>
      </Form>
    );
  }

  const confirming = step === "confirm";
  return (
    <div className="flex flex-col gap-4">
      <PinPad
        key={step}
        label={confirming ? t.wallet.confirmPin : t.wallet.choosePin}
        length={pinLength}
        value={confirming ? confirmPin : pin}
        onChange={(value) => {
          if (confirming) setConfirmPin(value);
          else setPin(value);
          if (error && value) setError(undefined);
        }}
        onComplete={(value) => {
          if (confirming) finish(value);
          else setStep("confirm");
        }}
        isDisabled={activate.isPending}
        error={error}
      />
      {activate.isPending ? (
        <div className="flex justify-center" aria-busy="true">
          <Spinner />
        </div>
      ) : null}
      <Button
        variant="ghost"
        className="min-h-11 self-center"
        isDisabled={activate.isPending}
        onPress={() => {
          setError(undefined);
          setPin("");
          setConfirmPin("");
          setStep(confirming ? "pin" : "details");
        }}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        {t.common.back}
      </Button>
    </div>
  );
}
