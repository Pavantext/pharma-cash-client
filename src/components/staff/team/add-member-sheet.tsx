"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { BranchChips } from "@/components/shared/branch-chips";
import { FormAlert } from "@/components/shared/feedback";
import {
  PasswordField,
  PhoneField,
  TextInputField,
} from "@/components/shared/form-fields";
import { Segmented } from "@/components/shared/segmented";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useCreateMember } from "@/hooks/team/use-team";
import type { BranchSummary, UserRole } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { generateTempPassword } from "@/lib/staff/temp-password";
import { fieldErrors, memberSchema } from "@/lib/validations/forms";
import { allRulesPass, passwordRules } from "@/lib/validations/password";
import { useI18n } from "@/providers/locale-provider";
import { ShareCredentials } from "./share-credentials";
import { validationText } from "./validation-text";

type AddMemberSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  branches: BranchSummary[];
};

type Created = { name: string; phone: string; password: string };

export function AddMemberSheet({
  isOpen,
  onOpenChange,
  branches,
}: AddMemberSheetProps) {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const createMember = useCreateMember();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("staff");
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);

  // A fresh form every time the sheet opens.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when the sheet opens
  useEffect(() => {
    if (!isOpen) return;
    setFullName("");
    setPhone("");
    setEmail("");
    setRole("staff");
    setBranchIds(branches.length === 1 && branches[0] ? [branches[0].id] : []);
    setPassword(generateTempPassword());
    setErrors({});
    setServerError(null);
    setCreated(null);
    createMember.reset();
  }, [isOpen]);

  const submit = () => {
    setServerError(null);
    const parsed = memberSchema.safeParse({
      full_name: fullName,
      phone,
      email,
      role,
      password,
      branch_ids: role === "admin" ? [] : branchIds,
    });
    if (!parsed.success) {
      setErrors(validationText(t, fieldErrors(parsed.error)));
      return;
    }
    const data = parsed.data;
    if (!allRulesPass(passwordRules(data.password, { phone: data.phone }))) {
      setErrors({ password: t.errors.weak_password });
      return;
    }
    setErrors({});
    createMember.mutate(data, {
      onSuccess: (user) => {
        toast.success(fmt(t.team.form.created, { name: user.full_name }));
        setCreated({
          name: user.full_name,
          phone: user.phone,
          password: data.password,
        });
      },
      onError: (error) => setServerError(toMessage(error)),
    });
  };

  const close = () => onOpenChange(false);

  if (created) {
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
          name={created.name}
          phone={created.phone}
          password={created.password}
        />
      </BottomSheet>
    );
  }

  const isPending = createMember.isPending;

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t.team.form.title}
      footer={
        <>
          <Button
            fullWidth
            variant="primary"
            onPress={submit}
            isDisabled={isPending}
          >
            {isPending ? <Spinner size="sm" color="current" /> : null}
            {t.team.form.create}
          </Button>
          <Button fullWidth variant="ghost" onPress={close}>
            {t.common.cancel}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5 pb-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <TextInputField
          label={t.team.form.name}
          value={fullName}
          onChange={setFullName}
          error={errors.full_name}
          autoComplete="off"
          autoCapitalize="words"
          isRequired
          isDisabled={isPending}
        />
        <PhoneField
          label={t.team.form.phone}
          value={phone}
          onChange={setPhone}
          error={errors.phone}
          placeholder={t.login.phonePlaceholder}
          isRequired
          isDisabled={isPending}
        />
        <TextInputField
          label={t.team.form.email}
          value={email}
          onChange={setEmail}
          error={errors.email}
          hint={t.team.form.emailHint}
          type="email"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          isDisabled={isPending}
        />

        <div className="flex flex-col gap-2">
          <span className="label text-[0.95rem]">{t.team.form.role}</span>
          <Segmented<UserRole>
            label={t.team.form.role}
            value={role}
            onChange={setRole}
            fullWidth
            isDisabled={isPending}
            options={[
              { id: "staff", label: t.roles.staff },
              { id: "admin", label: t.roles.admin },
            ]}
          />
        </div>

        {role === "staff" ? (
          <BranchChips
            label={t.team.form.branches}
            branches={branches}
            selected={branchIds}
            onChange={setBranchIds}
            isDisabled={isPending}
            error={errors.branch_ids}
          />
        ) : (
          <p className="rounded-2xl bg-ink-green-tint px-4 py-3 text-[0.95rem] text-ink-green">
            {t.team.form.branchesHint}
          </p>
        )}

        <PasswordField
          label={t.team.form.tempPassword}
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint={t.team.form.tempPasswordHint}
          autoComplete="new-password"
          isRequired
          isDisabled={isPending}
          trailing={
            <Button
              size="sm"
              variant="ghost"
              className="min-h-10 gap-1.5 px-3 text-ink-green"
              onPress={() => setPassword(generateTempPassword())}
              isDisabled={isPending}
            >
              <RefreshCw size={16} aria-hidden />
              {t.team.form.generate}
            </Button>
          }
        />

        <FormAlert>{serverError}</FormAlert>
        {/* Lets the keyboard's "Go" key submit the form. */}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </BottomSheet>
  );
}
