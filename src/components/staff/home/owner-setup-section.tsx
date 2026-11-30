"use client";

import { Skeleton } from "@heroui/react";
import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { FormAlert } from "@/components/shared/feedback";
import { SectionLabel } from "@/components/shared/page-header";
import { SealStamp } from "@/components/shared/seal-stamp";
import { Slip } from "@/components/shared/slip";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useBranches } from "@/hooks/branches/use-branches";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useTeamList } from "@/hooks/team/use-team";
import { fmt } from "@/lib/i18n";
import { type SetupStep, setupChecklist } from "@/lib/staff/setup";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

/** The owner's onboarding checklist, with a progress ring. */
export function OwnerSetupSection() {
  const { t } = useI18n();
  const { user } = useStaffSession();
  const isAdmin = user.role === "admin";
  const branches = useBranches({}, { enabled: isAdmin });
  const team = useTeamList({}, { enabled: isAdmin });
  const errorText = useErrorMessage();

  if (!isAdmin) return null;

  return (
    <section aria-labelledby="setup-title">
      <SectionLabel>
        <span id="setup-title">{t.home.setupTitle}</span>
      </SectionLabel>
      {branches.error || team.error ? (
        <FormAlert>{errorText(branches.error ?? team.error)}</FormAlert>
      ) : branches.data && team.data ? (
        <SetupSlip
          steps={setupChecklist({
            me: user,
            branches: branches.data,
            team: team.data,
          })}
        />
      ) : (
        <Slip className="flex items-center gap-4 p-5" aria-busy="true">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2 rounded-md" />
            <Skeleton className="h-3 w-3/4 rounded-md" />
          </div>
        </Slip>
      )}
    </section>
  );
}

function SetupSlip({ steps }: { steps: SetupStep[] }) {
  const { t } = useI18n();
  const done = steps.filter((step) => step.done).length;
  const total = steps.length;
  const progressLabel = fmt(t.home.setupProgress, { done, total });

  if (done === total) {
    return (
      <Slip className="flex items-center gap-4 p-5 animate-slip-in">
        <SealStamp ring={t.common.done} center={`${done}/${total}`} size={84} />
        <p className="font-display text-[1.25rem] leading-snug text-ink text-pretty">
          {t.home.setupDone}
        </p>
      </Slip>
    );
  }

  return (
    <Slip className="overflow-hidden animate-slip-in">
      <div className="flex items-center gap-4 p-5 pb-3">
        <ProgressRing done={done} total={total} label={progressLabel} />
        <p className="font-display text-[1.25rem] leading-snug text-ink">
          {progressLabel}
        </p>
      </div>
      <ul className="pb-2">
        {steps.map((step) => (
          <li key={step.id} className="border-t border-dashed border-rule">
            <Link
              href={step.href}
              className="tap flex min-h-14 items-center gap-3 px-5 py-3"
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border-[1.5px]",
                  step.done
                    ? "border-leaf bg-leaf text-slip"
                    : "border-rule text-transparent",
                )}
              >
                <Check size={15} strokeWidth={3.5} />
              </span>
              <span
                className={cn(
                  "flex-1 text-pretty",
                  step.done
                    ? "text-muted line-through"
                    : "font-semibold text-ink",
                )}
              >
                {t.home.setup[step.id]}
              </span>
              {step.done ? null : (
                <ChevronRight size={20} className="shrink-0 text-muted" />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </Slip>
  );
}

const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressRing({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  const fraction = total === 0 ? 0 : done / total;
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      role="img"
      aria-label={label}
      className="shrink-0"
    >
      <circle
        cx="34"
        cy="34"
        r={RING_RADIUS}
        fill="none"
        stroke="var(--rule)"
        strokeWidth="6"
      />
      <circle
        cx="34"
        cy="34"
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ink-green)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE * (1 - fraction)}
        transform="rotate(-90 34 34)"
        style={{ transition: "stroke-dashoffset 600ms ease" }}
      />
      <text
        x="34"
        y="39"
        textAnchor="middle"
        fontFamily="var(--app-font-display)"
        fontSize="16"
        fontWeight="700"
        fill="var(--ink)"
      >
        {done}/{total}
      </text>
    </svg>
  );
}
