"use client";

import { Button, Form, Spinner } from "@heroui/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import { PinPad } from "@/components/money/pin-pad";
import { PhoneField } from "@/components/shared/form-fields";
import { usePinLogin } from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { ApiClientError } from "@/lib/api/client";
import { normalizeIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

/** Mobile number → 4-digit PIN → signed in. */
export function PinSignIn({ pinLength }: { pinLength: number }) {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const login = usePinLogin();
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string>();
  const [normalized, setNormalized] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string>();

  const onNext = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = normalizeIndianMobile(phone);
    if (!value) {
      setPhoneError(t.validation.phone);
      return;
    }
    setPhoneError(undefined);
    setNormalized(value);
  };

  const submit = (entered: string) => {
    if (!normalized || login.isPending) return;
    setError(undefined);
    login.mutate(
      { phone: normalized, pin: entered },
      {
        onError: (failure) => {
          setPin("");
          setError(
            failure instanceof ApiClientError &&
              failure.code === "invalid_credentials"
              ? t.wallet.pinWrong
              : toErrorText(failure),
          );
        },
      },
    );
  };

  if (!normalized) {
    return (
      <Form
        onSubmit={onNext}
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

  return (
    <div className="flex flex-col gap-4">
      <PinPad
        label={t.wallet.pinTitle}
        length={pinLength}
        value={pin}
        onChange={(value) => {
          setPin(value);
          if (error) setError(undefined);
        }}
        onComplete={submit}
        isDisabled={login.isPending}
        error={error}
      />
      {login.isPending ? (
        <div className="flex justify-center" aria-busy="true">
          <Spinner />
        </div>
      ) : null}
      <Button
        variant="ghost"
        className="min-h-11 self-center"
        onPress={() => {
          setNormalized(null);
          setPin("");
          setError(undefined);
        }}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        {t.wallet.changeNumber}
      </Button>
    </div>
  );
}
