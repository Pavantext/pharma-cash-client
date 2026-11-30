"use client";

import { Button, Form, Spinner, toast } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormAlert, RuleChecklist } from "@/components/shared/feedback";
import { PasswordField } from "@/components/shared/form-fields";
import { PageHeader } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { useSession } from "@/hooks/auth/use-session";
import { useChangePassword } from "@/hooks/auth/use-session-actions";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { nextStaffRoute, STAFF_ROUTES } from "@/lib/staff/routing";
import { allRulesPass, passwordRules } from "@/lib/validations/password";
import { useI18n } from "@/providers/locale-provider";

export function ChangePasswordScreen() {
  const { t } = useI18n();
  const { user } = useStaffSession();
  const { refetch } = useSession();
  const router = useRouter();
  const changePassword = useChangePassword();
  const toErrorText = useErrorMessage();

  // Decided once: after saving, the refreshed session no longer requires a change.
  const [forced] = useState(user.must_change_password);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [serverError, setServerError] = useState<unknown>(null);

  const rules = passwordRules(next, { phone: user.phone, current, confirm });
  const canSubmit =
    current.length > 0 && allRulesPass(rules) && !changePassword.isPending;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setServerError(null);
    try {
      await changePassword.mutateAsync({
        current_password: current,
        new_password: next,
      });
    } catch (error) {
      setServerError(error);
      return;
    }
    toast.success(t.password.saved);
    if (forced) {
      const fresh = await refetch();
      router.replace(
        fresh.data ? nextStaffRoute(fresh.data) : STAFF_ROUTES.home,
      );
    } else {
      router.replace(STAFF_ROUTES.me);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {forced ? null : (
        <Button
          variant="ghost"
          onPress={() => router.push(STAFF_ROUTES.me)}
          className="-ml-3 self-start text-ink-soft"
        >
          <ArrowLeft size={20} />
          {t.common.back}
        </Button>
      )}

      <PageHeader
        eyebrow={forced ? t.password.eyebrow : undefined}
        title={forced ? t.password.title : t.password.changeTitle}
        subtitle={forced ? t.password.subtitle : t.password.changeSubtitle}
      />

      <Slip className="animate-slip-in p-5 sm:p-6">
        <Form
          onSubmit={onSubmit}
          validationBehavior="aria"
          className="flex flex-col gap-4"
        >
          {/* Lets password managers file the new password under this account. */}
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={user.phone}
            readOnly
            hidden
          />
          <PasswordField
            name="current-password"
            label={forced ? t.password.currentTemp : t.password.current}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            autoFocus
            isRequired
          />
          <PasswordField
            name="new-password"
            label={t.password.next}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            isRequired
          />
          <PasswordField
            name="confirm-password"
            label={t.password.confirm}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            isRequired
          />

          <div className="rounded-2xl bg-paper/70 p-4">
            <RuleChecklist
              items={rules.map((rule) => ({
                id: rule.id,
                ok: rule.ok,
                label: t.password.rules[rule.id],
              }))}
            />
          </div>

          <div aria-live="polite">
            {serverError ? (
              <FormAlert>{toErrorText(serverError)}</FormAlert>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            isDisabled={!canSubmit}
            className="min-h-[3.25rem] text-[1.05rem]"
          >
            {changePassword.isPending ? (
              <>
                <Spinner size="sm" color="current" />
                {t.common.saving}
              </>
            ) : (
              t.password.submit
            )}
          </Button>
        </Form>
      </Slip>
    </div>
  );
}
