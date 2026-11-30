"use client";

import { Spinner, Switch, toast } from "@heroui/react";
import { ChevronRight, KeyRound, LogOut } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ConfirmSheet } from "@/components/shared/confirm-sheet";
import { FormAlert } from "@/components/shared/feedback";
import { SectionLabel } from "@/components/shared/page-header";
import { Slip } from "@/components/shared/slip";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import {
  useRevokeMemberSessions,
  useUpdateMember,
} from "@/hooks/team/use-team";
import type { AdminUser } from "@/lib/api/types";
import { useI18n } from "@/providers/locale-provider";
import { ResetPasswordSheet } from "./reset-password-sheet";

type AccessSectionProps = {
  member: AdminUser;
  isSelf: boolean;
};

function ActionRow({
  icon,
  title,
  hint,
  onPress,
  tone = "ink",
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  onPress: () => void;
  tone?: "ink" | "brick";
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="tap flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left outline-none focus-visible:bg-paper"
    >
      <span
        className={
          tone === "brick"
            ? "grid size-10 shrink-0 place-items-center rounded-full bg-brick-tint text-brick"
            : "grid size-10 shrink-0 place-items-center rounded-full bg-ink-green-tint text-ink-green"
        }
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={
            tone === "brick"
              ? "block font-semibold text-brick"
              : "block font-semibold text-ink"
          }
        >
          {title}
        </span>
        <span className="block text-[0.9rem] text-muted">{hint}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </button>
  );
}

/** Can they sign in, a new temporary password, and "sign out everywhere". */
export function AccessSection({ member, isSelf }: AccessSectionProps) {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const update = useUpdateMember(member.id);
  const revoke = useRevokeMemberSessions(member.id);
  const [confirmDisable, setConfirmDisable] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setActive = (isActive: boolean) => {
    setError(null);
    update.mutate(
      { is_active: isActive },
      {
        onSuccess: () => {
          setConfirmDisable(false);
          toast.success(t.team.detail.saved);
        },
        onError: (failure) => {
          setConfirmDisable(false);
          setError(toMessage(failure));
        },
      },
    );
  };

  const signOutEverywhere = () => {
    setError(null);
    revoke.mutate(undefined, {
      onSuccess: () => {
        setConfirmRevoke(false);
        toast.success(t.team.detail.signedOut);
      },
      onError: (failure) => {
        setConfirmRevoke(false);
        setError(toMessage(failure));
      },
    });
  };

  return (
    <section>
      <SectionLabel>{t.team.detail.access}</SectionLabel>
      <Slip className="flex flex-col divide-y divide-dashed divide-rule overflow-hidden">
        {isSelf ? null : (
          <div className="flex min-h-16 items-center gap-4 px-5 py-4">
            <Switch
              isSelected={member.is_active}
              isDisabled={update.isPending}
              onChange={(next) => {
                if (next) setActive(true);
                else setConfirmDisable(true);
              }}
              className="w-full justify-between gap-4"
            >
              <Switch.Content className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">
                  {t.team.detail.active}
                </span>
                <span className="block text-[0.9rem] text-muted">
                  {t.team.detail.activeHint}
                </span>
              </Switch.Content>
              {update.isPending ? (
                <Spinner size="sm" />
              ) : (
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              )}
            </Switch>
          </div>
        )}

        {isSelf ? null : (
          <ActionRow
            icon={<KeyRound size={20} aria-hidden />}
            title={t.team.detail.resetPassword}
            hint={t.team.detail.resetHint}
            onPress={() => setIsResetting(true)}
          />
        )}

        <ActionRow
          icon={<LogOut size={20} aria-hidden />}
          title={t.team.detail.signOutEverywhere}
          hint={t.team.detail.signOutEverywhereHint}
          onPress={() => setConfirmRevoke(true)}
          tone="brick"
        />
      </Slip>

      <FormAlert className="mt-3">{error}</FormAlert>

      <ConfirmSheet
        isOpen={confirmDisable}
        onOpenChange={setConfirmDisable}
        title={member.full_name}
        body={t.team.detail.activeHint}
        confirmLabel={t.common.continue}
        onConfirm={() => setActive(false)}
        isPending={update.isPending}
      />
      <ConfirmSheet
        isOpen={confirmRevoke}
        onOpenChange={setConfirmRevoke}
        title={t.team.detail.signOutEverywhere}
        body={t.team.detail.signOutEverywhereHint}
        confirmLabel={t.team.detail.signOutEverywhere}
        onConfirm={signOutEverywhere}
        isPending={revoke.isPending}
      />
      {isSelf ? null : (
        <ResetPasswordSheet
          member={member}
          isOpen={isResetting}
          onOpenChange={setIsResetting}
        />
      )}
    </section>
  );
}
