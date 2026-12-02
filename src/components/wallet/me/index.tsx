"use client";

import { Button, Form, Spinner, toast } from "@heroui/react";
import { KeyRound, LogOut } from "lucide-react";
import { type FormEvent, useState } from "react";
import { PinPad } from "@/components/money/pin-pad";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { TextInputField } from "@/components/shared/form-fields";
import { LanguageSwitch } from "@/components/shared/language-switch";
import { PageHeader, SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { MenuGroup, MenuRow } from "@/components/staff/me/menu-row";
import {
  useChangePin,
  useCustomerLogout,
  useSignedInCustomer,
  useUpdateCustomer,
} from "@/hooks/customer/use-customer";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { ApiClientError } from "@/lib/api/client";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";

const PIN_LENGTH = 4;

/** Name, language, PIN and sign out. */
export function WalletMeScreen() {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const { customer } = useSignedInCustomer();
  const update = useUpdateCustomer();
  const { mutate: saveProfile } = update;
  const logout = useCustomerLogout();
  const [draft, setDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [pinOpen, setPinOpen] = useState(false);
  const [pinSheetKey, setPinSheetKey] = useState(0);

  const name = draft ?? customer.full_name ?? "";

  const onSaveName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (update.isPending) return;
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError(t.validation.name);
      return;
    }
    setNameError(undefined);
    saveProfile(
      { full_name: trimmed },
      {
        onSuccess: () => {
          setDraft(null);
          toast.success(t.wallet.saved);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t.wallet.meTitle}
        subtitle={formatIndianMobile(customer.phone)}
      />

      <Slip className="p-5">
        <Form
          onSubmit={onSaveName}
          validationBehavior="aria"
          className="flex flex-col gap-4"
        >
          <TextInputField
            label={t.wallet.name}
            value={name}
            onChange={(value) => {
              setDraft(value);
              if (nameError) setNameError(undefined);
            }}
            error={nameError}
            autoCapitalize="words"
            autoComplete="name"
            maxLength={120}
          />
          {update.error ? (
            <FormAlert>{toErrorText(update.error)}</FormAlert>
          ) : null}
          <Button
            type="submit"
            variant="primary"
            className="min-h-12 self-start px-8"
            isDisabled={update.isPending || draft === null}
          >
            {update.isPending ? <Spinner size="sm" color="current" /> : null}
            {t.wallet.save}
          </Button>
        </Form>
      </Slip>

      <section aria-labelledby="language-title">
        <SectionLabel>
          <span id="language-title">{t.language.label}</span>
        </SectionLabel>
        <LanguageSwitch
          fullWidth
          onChange={(locale) => saveProfile({ locale })}
        />
      </section>

      <MenuGroup>
        {customer.has_pin ? (
          <MenuRow
            icon={<KeyRound size={20} />}
            title={t.wallet.changePin}
            onPress={() => {
              setPinSheetKey((key) => key + 1);
              setPinOpen(true);
            }}
          />
        ) : null}
        <MenuRow
          icon={<LogOut size={20} />}
          title={t.wallet.signOut}
          tone="danger"
          onPress={() => logout.mutate()}
        />
      </MenuGroup>

      {customer.has_pin ? (
        <ChangePinSheet
          key={pinSheetKey}
          isOpen={pinOpen}
          onOpenChange={setPinOpen}
        />
      ) : null}
    </div>
  );
}

type PinStep = "current" | "next" | "confirm";

function ChangePinSheet({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const toErrorText = useErrorMessage();
  const changePin = useChangePin();
  const [step, setStep] = useState<PinStep>("current");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();

  const values: Record<PinStep, [string, (value: string) => void]> = {
    current: [current, setCurrent],
    next: [next, setNext],
    confirm: [confirm, setConfirm],
  };
  const labels: Record<PinStep, string> = {
    current: t.wallet.currentPin,
    next: t.wallet.newPin,
    confirm: t.wallet.confirmPin,
  };
  const [value, setValue] = values[step];

  const restart = (to: PinStep, message?: string) => {
    setError(message);
    if (to === "current") setCurrent("");
    setNext("");
    setConfirm("");
    setStep(to);
  };

  const onComplete = (entered: string) => {
    if (step === "current") {
      setStep("next");
      return;
    }
    if (step === "next") {
      setStep("confirm");
      return;
    }
    if (entered !== next) {
      restart("next", t.wallet.pinsDontMatch);
      return;
    }
    changePin.mutate(
      { current, next },
      {
        onSuccess: () => {
          toast.success(t.wallet.pinChanged);
          onOpenChange(false);
        },
        onError: (failure) => {
          const code = failure instanceof ApiClientError ? failure.code : null;
          restart(
            code === "weak_pin" ? "next" : "current",
            toErrorText(failure),
          );
        },
      },
    );
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t.wallet.changePin}
    >
      <div className="flex flex-col gap-4 pb-4">
        <PinPad
          key={step}
          label={labels[step]}
          length={PIN_LENGTH}
          value={value}
          onChange={(entered) => {
            setValue(entered);
            if (error && entered) setError(undefined);
          }}
          onComplete={onComplete}
          isDisabled={changePin.isPending}
          error={error}
        />
        {changePin.isPending ? (
          <div className="flex justify-center" aria-busy="true">
            <Spinner />
          </div>
        ) : null}
      </div>
    </BottomSheet>
  );
}
