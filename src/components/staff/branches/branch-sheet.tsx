"use client";

import { Button, Spinner, Switch, toast } from "@heroui/react";
import { useState } from "react";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { PhoneField, TextInputField } from "@/components/shared/form-fields";
import {
  useCreateBranch,
  useUpdateBranch,
} from "@/hooks/branches/use-branches";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { Branch } from "@/lib/api/types";
import { fmt, type Messages } from "@/lib/i18n";
import {
  branchSchema,
  branchUpdateSchema,
  type FieldErrors,
  fieldErrors,
} from "@/lib/validations/forms";
import { useI18n } from "@/providers/locale-provider";

type BranchSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The branch to edit; omit to add a new one. */
  branch?: Branch | null;
};

function validationText(
  t: Messages,
  key: string | undefined,
): string | undefined {
  if (!key) return undefined;
  return key in t.validation
    ? t.validation[key as keyof Messages["validation"]]
    : t.errors.validation_error;
}

/** Add or edit a branch. Remount (via `key`) for each branch so fields start fresh. */
export function BranchSheet({
  isOpen,
  onOpenChange,
  branch,
}: BranchSheetProps) {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const isEdit = Boolean(branch);

  const [code, setCode] = useState("");
  const [name, setName] = useState(branch?.name ?? "");
  const [area, setArea] = useState(branch?.area ?? "");
  const [address, setAddress] = useState(branch?.address ?? "");
  const [phone, setPhone] = useState(branch?.phone?.replace(/^\+91/, "") ?? "");
  const [isMain, setIsMain] = useState(branch?.is_main ?? false);
  const [isActive, setIsActive] = useState(branch?.is_active ?? true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = createBranch.isPending || updateBranch.isPending;
  const fieldError = (field: string) => validationText(t, errors[field]);

  const submit = () => {
    setServerError(null);
    const onError = (error: unknown) => setServerError(errorText(error));

    if (branch) {
      const parsed = branchUpdateSchema.safeParse({
        name,
        area,
        address,
        phone,
        is_main: isMain,
        is_active: isActive,
      });
      if (!parsed.success) {
        setErrors(fieldErrors(parsed.error));
        return;
      }
      setErrors({});
      updateBranch.mutate(
        { id: branch.id, payload: parsed.data },
        {
          onSuccess: () => {
            toast.success(t.branches.form.saved);
            onOpenChange(false);
          },
          onError,
        },
      );
      return;
    }

    const parsed = branchSchema.safeParse({
      code,
      name,
      area,
      address,
      phone,
      is_main: isMain,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    createBranch.mutate(parsed.data, {
      onSuccess: (created) => {
        toast.success(fmt(t.branches.form.created, { name: created.name }));
        onOpenChange(false);
      },
      onError,
    });
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={isEdit ? t.branches.form.editTitle : t.branches.form.newTitle}
      description={branch ? `Rx ${branch.code}` : undefined}
      footer={
        <Button
          fullWidth
          variant="primary"
          isDisabled={isPending}
          onPress={submit}
        >
          {isPending ? <Spinner size="sm" color="current" /> : null}
          {isPending
            ? t.common.saving
            : isEdit
              ? t.common.save
              : t.branches.form.create}
        </Button>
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
        {isEdit ? null : (
          <TextInputField
            label={t.branches.form.code}
            value={code}
            onChange={(value) => setCode(value.toUpperCase())}
            error={fieldError("code")}
            hint={t.branches.form.codeHint}
            placeholder="MAYURA-CB"
            autoCapitalize="characters"
            maxLength={32}
            mono
            isRequired
            autoFocus
          />
        )}
        <TextInputField
          label={t.branches.form.name}
          value={name}
          onChange={setName}
          error={fieldError("name")}
          autoComplete="organization"
          autoCapitalize="words"
          maxLength={120}
          isRequired
        />
        <TextInputField
          label={t.branches.form.area}
          value={area}
          onChange={setArea}
          error={fieldError("area")}
          autoCapitalize="words"
          maxLength={120}
          isRequired
        />
        <TextInputField
          label={t.branches.form.address}
          value={address}
          onChange={setAddress}
          error={fieldError("address")}
          hint={t.common.optional}
          autoComplete="street-address"
          maxLength={255}
        />
        <PhoneField
          label={t.branches.form.phone}
          value={phone}
          onChange={setPhone}
          error={fieldError("phone")}
          hint={t.common.optional}
          placeholder={t.login.phonePlaceholder}
        />

        <div className="flex flex-col gap-1 rounded-2xl bg-paper/70 p-1">
          <SheetSwitch
            label={t.branches.form.isMain}
            isSelected={isMain}
            onChange={setIsMain}
          />
          {isEdit ? (
            <SheetSwitch
              label={t.branches.form.open}
              hint={t.branches.form.openHint}
              isSelected={isActive}
              onChange={setIsActive}
            />
          ) : null}
        </div>

        <div aria-live="polite">
          {serverError ? <FormAlert>{serverError}</FormAlert> : null}
        </div>
        {/* Lets the phone keyboard's "Go" key submit the form. */}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </BottomSheet>
  );
}

function SheetSwitch({
  label,
  hint,
  isSelected,
  onChange,
}: {
  label: string;
  hint?: string;
  isSelected: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Switch
      isSelected={isSelected}
      onChange={onChange}
      className="flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-4 py-2"
    >
      <Switch.Content className="flex-1">
        <span className="block font-semibold text-ink">{label}</span>
        {hint ? (
          <span className="block text-[0.9rem] text-muted">{hint}</span>
        ) : null}
      </Switch.Content>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
    </Switch>
  );
}
