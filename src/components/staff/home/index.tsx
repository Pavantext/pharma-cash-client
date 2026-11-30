"use client";

import { Chip } from "@heroui/react";
import { ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SealStamp } from "@/components/shared/seal-stamp";
import { Slip, Ticket } from "@/components/shared/slip";
import { StaffAvatar } from "@/components/shared/staff-avatar";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import type { Branch } from "@/lib/api/types";
import { firstName, greetingPeriod } from "@/lib/staff/people";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { useI18n } from "@/providers/locale-provider";
import { primaryLinkClass, softLinkClass } from "./link-styles";
import { OwnerSetupSection } from "./owner-setup-section";
import { TeamGlanceSection } from "./team-glance-section";

export function HomeScreen() {
  const { t, intlLocale } = useI18n();
  const { user, active_branch } = useStaffSession();
  const [now] = useState(() => new Date());
  const isAdmin = user.role === "admin";

  const dateLabel = new Intl.DateTimeFormat(intlLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-4 animate-rise">
        <div className="min-w-0">
          <p className="eyebrow mb-2">{dateLabel}</p>
          <h1 className="font-display text-[2.4rem] leading-[1.02] text-ink text-balance">
            {t.home.greeting[greetingPeriod(now)]},
            <br />
            <span className="text-ink-green">{firstName(user.full_name)}</span>
          </h1>
        </div>
        <Link
          href={STAFF_ROUTES.me}
          aria-label={t.nav.me}
          className="tap mt-1 shrink-0 rounded-full"
        >
          <StaffAvatar id={user.id} name={user.full_name} />
        </Link>
      </header>

      {active_branch ? (
        <OnDutyTicket branch={active_branch} now={now} />
      ) : (
        <NoBranchSlip />
      )}

      <CounterPlaceholder />

      {isAdmin ? (
        <>
          <OwnerSetupSection />
          <TeamGlanceSection />
        </>
      ) : null}
    </div>
  );
}

function OnDutyTicket({ branch, now }: { branch: Branch; now: Date }) {
  const { t, intlLocale } = useI18n();
  const day = new Intl.DateTimeFormat(intlLocale, { day: "numeric" }).format(
    now,
  );
  const month = new Intl.DateTimeFormat(intlLocale, { month: "short" })
    .format(now)
    .toUpperCase();

  return (
    <Ticket
      className="animate-slip-in"
      headClassName="relative min-h-[9.5rem] pr-32"
      head={
        <>
          <p className="eyebrow">{t.home.onDutyAt}</p>
          <p className="mt-2 font-display text-[1.9rem] leading-tight text-ink">
            {branch.name}
          </p>
          <p className="mt-1 text-ink-soft">{branch.area}</p>
          <SealStamp
            ring={t.branch.onDuty}
            center={day}
            caption={month}
            size={104}
            className="absolute top-3 right-3"
          />
        </>
      }
      stub={
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[0.9rem] tracking-wide text-ink-soft">
            Rx {branch.code}
          </span>
          <Link href={STAFF_ROUTES.branch} className={softLinkClass}>
            {t.home.switchBranch}
            <ArrowRight size={16} />
          </Link>
        </div>
      }
    />
  );
}

function NoBranchSlip() {
  const { t } = useI18n();
  return (
    <Slip
      variant="dashed"
      className="flex flex-col items-start gap-3 p-5 animate-slip-in"
    >
      <span className="grid size-11 place-items-center rounded-full bg-seal-tint text-seal">
        <Store size={22} />
      </span>
      <div>
        <p className="font-display text-[1.5rem] leading-tight text-ink">
          {t.home.noBranch}
        </p>
        <p className="mt-1 text-muted text-pretty">{t.home.noBranchHint}</p>
      </div>
      <Link href={STAFF_ROUTES.branch} className={primaryLinkClass}>
        {t.home.chooseBranch}
        <ArrowRight size={18} />
      </Link>
    </Slip>
  );
}

function CounterPlaceholder() {
  const { t } = useI18n();
  return (
    <Slip
      variant="dashed"
      className="flex items-start gap-4 p-5 animate-slip-in"
      style={{ animationDelay: "80ms" }}
    >
      <RupeeCoin />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-[1.35rem] leading-tight text-ink">
            {t.home.counterTitle}
          </p>
          <Chip
            size="sm"
            variant="soft"
            className="bg-seal-tint font-mono text-[0.7rem] font-semibold tracking-[0.12em] text-seal uppercase"
          >
            {t.home.comingNext}
          </Chip>
        </div>
        <p className="mt-1.5 text-muted text-pretty">{t.home.counterHint}</p>
      </div>
    </Slip>
  );
}

/** A saffron PharmaCash coin — the rupees customers will earn at the counter. */
function RupeeCoin() {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="26" cy="26" r="24" fill="var(--seal-tint)" />
      <circle
        cx="26"
        cy="26"
        r="19.5"
        fill="none"
        stroke="var(--seal)"
        strokeWidth="1.4"
        strokeDasharray="2 2.6"
      />
      <path
        d="M19 17h14M19 22.5h14M19 17h4.5a5.5 5.5 0 0 1 0 11H19l10 8.5"
        fill="none"
        stroke="var(--seal)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
