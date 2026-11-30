"use client";

import { Button, Spinner, toast } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/feedback";
import { PageHeader } from "@/components/shared/page-header";
import { SealStamp } from "@/components/shared/seal-stamp";
import { Ticket } from "@/components/shared/slip";
import { useSelectBranch } from "@/hooks/auth/use-session-actions";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { Branch } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { cn, haptic } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

const STAMP_HOLD_MS = 1100;

export function BranchPickerScreen() {
  const { t, locale, intlLocale } = useI18n();
  const session = useStaffSession();
  const router = useRouter();
  const selectBranch = useSelectBranch();
  const toErrorText = useErrorMessage();

  const [stampedId, setStampedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const pendingId = selectBranch.isPending ? selectBranch.variables : null;
  const activeId = session.active_branch?.id ?? null;
  const isBusy = Boolean(pendingId || stampedId);

  // Let the stamp land before moving on to the home screen.
  useEffect(() => {
    if (!stampedId) return;
    const timer = window.setTimeout(
      () => router.replace(STAFF_ROUTES.home),
      STAMP_HOLD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [stampedId, router]);

  const today = new Date();
  const isLatin = locale === "en";
  const stampRing = isLatin ? t.branch.onDuty.toUpperCase() : t.branch.onDuty;
  const stampDay = new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
  }).format(today);
  const monthText = new Intl.DateTimeFormat(intlLocale, {
    month: "short",
  }).format(today);
  const stampMonth = isLatin ? monthText.toUpperCase() : monthText;

  const choose = async (branch: Branch) => {
    if (isBusy) return;
    try {
      await selectBranch.mutateAsync(branch.id);
    } catch (error) {
      toast.danger(toErrorText(error));
      return;
    }
    haptic([10, 40, 18]);
    setStampedId(branch.id);
    setAnnouncement(fmt(t.branch.stamped, { branch: branch.name }));
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t.branch.eyebrow}
        title={t.branch.title}
        subtitle={t.branch.subtitle}
      />

      {session.branches.length === 0 ? (
        <EmptyState title={t.errors.no_branch_access} />
      ) : (
        <ul className="flex flex-col gap-4">
          {session.branches.map((branch, index) => {
            const isStamped = stampedId === branch.id;
            const isActive = !stampedId && activeId === branch.id;
            const isPending = pendingId === branch.id;
            const isDisabled = isBusy && !isPending && !isStamped;
            return (
              <li
                key={branch.id}
                className="animate-slip-in"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <button
                  type="button"
                  aria-pressed={isActive || isStamped}
                  disabled={isDisabled}
                  onClick={() => void choose(branch)}
                  className={cn(
                    "tap relative block w-full rounded-[1.25rem] text-left transition-[transform,opacity] duration-200",
                    "hover:-translate-y-0.5 disabled:opacity-45 disabled:hover:translate-y-0",
                  )}
                >
                  <Ticket
                    head={
                      <div className="flex min-h-14 flex-col items-start gap-2 pr-24">
                        <span className="font-display text-[1.65rem] leading-tight text-ink">
                          {branch.name}
                        </span>
                        {branch.is_main ? (
                          <span className="inline-flex items-center rounded-full bg-seal-tint px-2.5 py-0.5 text-[0.8rem] font-semibold text-seal">
                            {t.branch.main}
                          </span>
                        ) : null}
                      </div>
                    }
                    stub={
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-ink-soft">{branch.area}</span>
                        {isPending ? (
                          <Spinner
                            size="sm"
                            color="current"
                            className="text-ink-green"
                          />
                        ) : (
                          <span className="font-mono text-[0.78rem] tracking-[0.12em] text-muted">
                            Rx {branch.code}
                          </span>
                        )}
                      </div>
                    }
                  />
                  {isStamped || isActive ? (
                    <SealStamp
                      ring={stampRing}
                      center={stampDay}
                      caption={stampMonth}
                      size={96}
                      animate={isStamped}
                      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {session.user.role === "admin" ? (
        <Button
          variant="ghost"
          onPress={() => router.replace(STAFF_ROUTES.home)}
          isDisabled={isBusy}
          className="self-center text-ink-soft"
        >
          {t.branch.skip}
        </Button>
      ) : null}
    </div>
  );
}
