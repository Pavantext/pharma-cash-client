"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { useState } from "react";
import { BranchChips } from "@/components/shared/branch-chips";
import { FormAlert } from "@/components/shared/feedback";
import { TextInputField } from "@/components/shared/form-fields";
import { SectionLabel } from "@/components/shared/page-header";
import { Segmented } from "@/components/shared/segmented";
import { Slip } from "@/components/shared/slip";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useUpdateMember } from "@/hooks/team/use-team";
import type {
  AdminUser,
  BranchSummary,
  UpdateUserPayload,
  UserRole,
} from "@/lib/api/types";
import { fieldErrors, memberUpdateSchema } from "@/lib/validations/forms";
import { useI18n } from "@/providers/locale-provider";
import { validationText } from "../validation-text";

type DetailsSectionProps = {
  member: AdminUser;
  branches: BranchSummary[];
  isSelf: boolean;
};

function sameIds(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

/** Name, Google email, role and branches. Only changed fields are sent. */
export function DetailsSection({
  member,
  branches,
  isSelf,
}: DetailsSectionProps) {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const update = useUpdateMember(member.id);

  const memberBranchIds = member.branches.map((b) => b.id);
  const [fullName, setFullName] = useState(member.full_name);
  const [email, setEmail] = useState(member.email ?? "");
  const [role, setRole] = useState<UserRole>(member.role);
  const [branchIds, setBranchIds] = useState<string[]>(memberBranchIds);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const isDirty =
    fullName.trim() !== member.full_name ||
    email.trim().toLowerCase() !== (member.email ?? "") ||
    role !== member.role ||
    (role === "staff" && !sameIds(branchIds, memberBranchIds));

  const save = () => {
    setServerError(null);
    const parsed = memberUpdateSchema.safeParse({
      full_name: fullName,
      email,
      role,
      branch_ids: role === "admin" ? [] : branchIds,
    });
    if (!parsed.success) {
      setErrors(validationText(t, fieldErrors(parsed.error)));
      return;
    }
    setErrors({});
    const next = parsed.data;
    const payload: UpdateUserPayload = {};
    if (next.full_name !== member.full_name) payload.full_name = next.full_name;
    if (next.email !== member.email) payload.email = next.email;
    if (!isSelf && next.role !== member.role) payload.role = next.role;
    // Admins work everywhere; the server clears their branch list itself.
    if (
      next.role === "staff" &&
      (next.role !== member.role || !sameIds(next.branch_ids, memberBranchIds))
    ) {
      payload.branch_ids = next.branch_ids;
    }
    if (Object.keys(payload).length === 0) return;

    update.mutate(payload, {
      onSuccess: () => toast.success(t.team.detail.saved),
      onError: (error) => setServerError(toMessage(error)),
    });
  };

  const isPending = update.isPending;

  return (
    <section>
      <SectionLabel>{t.team.detail.details}</SectionLabel>
      <Slip className="flex flex-col gap-5 p-5">
        <form
          className="flex flex-col gap-5"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (isDirty) save();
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

          {isSelf ? null : (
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
          )}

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

          <FormAlert>{serverError}</FormAlert>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            isDisabled={!isDirty || isPending}
          >
            {isPending ? <Spinner size="sm" color="current" /> : null}
            {t.team.detail.saveChanges}
          </Button>
        </form>
      </Slip>
    </section>
  );
}
