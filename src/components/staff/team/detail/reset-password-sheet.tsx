"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { PasswordField } from "@/components/shared/form-fields";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useResetMemberPassword } from "@/hooks/team/use-team";
import type { AdminUser } from "@/lib/api/types";
import { generateTempPassword } from "@/lib/staff/temp-password";
import { allRulesPass, passwordRules } from "@/lib/validations/password";
import { useI18n } from "@/providers/locale-provider";
import { ShareCredentials } from "../share-credentials";

type ResetPasswordSheetProps = {
  member: AdminUser;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export function ResetPasswordSheet({
  member,
  isOpen,
  onOpenChange,
}: ResetPasswordSheetProps) {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const reset = useResetMemberPassword(member.id);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sharedPassword, setSharedPassword] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when the sheet opens
  useEffect(() => {
    if (!isOpen) return;
    setPassword(generateTempPassword());
    setError(undefined);
    setServerError(null);
    setSharedPassword(null);
    reset.reset();
  }, [isOpen]);

  const submit = () => {
    setServerError(null);
    if (!allRulesPass(passwordRules(password, { phone: member.phone }))) {
      setError(t.errors.weak_password);
      return;
    }
    setError(undefined);
    reset.mutate(password, {
      onSuccess: () => {
        toast.success(t.team.detail.resetDone);
        setSharedPassword(password);
      },
      onError: (failure) => setServerError(toMessage(failure)),
    });
  };

  const close = () => onOpenChange(false);

  if (sharedPassword) {
    return (
      <BottomSheet
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        title={t.team.share.title}
        footer={
          <Button fullWidth variant="ghost" onPress={close}>
            {t.common.done}
          </Button>
        }
      >
        <ShareCredentials
          name={member.full_name}
          phone={member.phone}
          password={sharedPassword}
        />
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t.team.detail.resetPassword}
      description={t.team.detail.resetHint}
      footer={
        <>
          <Button
            fullWidth
            variant="primary"
            onPress={submit}
            isDisabled={reset.isPending}
          >
            {reset.isPending ? <Spinner size="sm" color="current" /> : null}
            {t.team.detail.resetPassword}
          </Button>
          <Button fullWidth variant="ghost" onPress={close}>
            {t.common.cancel}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-4 pb-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <PasswordField
          label={t.team.form.tempPassword}
          value={password}
          onChange={setPassword}
          error={error}
          hint={t.team.form.tempPasswordHint}
          autoComplete="new-password"
          isRequired
          isDisabled={reset.isPending}
          trailing={
            <Button
              size="sm"
              variant="ghost"
              className="min-h-10 gap-1.5 px-3 text-ink-green"
              onPress={() => setPassword(generateTempPassword())}
              isDisabled={reset.isPending}
            >
              <RefreshCw size={16} aria-hidden />
              {t.team.form.generate}
            </Button>
          }
        />
        <FormAlert>{serverError}</FormAlert>
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </BottomSheet>
  );
}
