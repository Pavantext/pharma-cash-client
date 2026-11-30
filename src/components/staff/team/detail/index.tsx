"use client";

import { Chip, Skeleton } from "@heroui/react";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormAlert, ScreenMessage } from "@/components/shared/feedback";
import { Slip, Ticket } from "@/components/shared/slip";
import { StaffAvatar } from "@/components/shared/staff-avatar";
import { AdminOnly } from "@/components/staff/admin-only";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useTeamMember } from "@/hooks/team/use-team";
import { ApiClientError } from "@/lib/api/client";
import type { AdminUser } from "@/lib/api/types";
import { isLocked } from "@/lib/staff/people";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { MemberStatusChips } from "../status-chips";
import { AccessSection } from "./access-section";
import { DetailsSection } from "./details-section";

export function MemberDetailScreen() {
  return (
    <AdminOnly>
      <Suspense fallback={<DetailSkeleton />}>
        <MemberDetail />
      </Suspense>
    </AdminOnly>
  );
}

function BackToTeam() {
  const { t } = useI18n();
  return (
    <Link
      href={STAFF_ROUTES.team}
      className="tap -ml-2 inline-flex min-h-11 items-center gap-1 self-start rounded-full px-2 font-semibold text-ink-green outline-none"
    >
      <ChevronLeft size={20} aria-hidden />
      {t.nav.team}
    </Link>
  );
}

function MemberDetail() {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const session = useStaffSession();
  const member = useTeamMember(id);

  const notFound =
    !id ||
    (member.error instanceof ApiClientError &&
      (member.error.statusCode === 404 || member.error.statusCode === 422));

  if (notFound) {
    return (
      <ScreenMessage
        title={t.team.detail.notFound}
        onRetry={() => router.push(STAFF_ROUTES.team)}
        retryLabel={t.common.back}
      />
    );
  }

  if (member.isPending) return <DetailSkeleton />;

  if (member.isError || !member.data) {
    return (
      <div className="flex flex-col gap-6">
        <BackToTeam />
        <FormAlert>{toMessage(member.error)}</FormAlert>
      </div>
    );
  }

  const data = member.data;
  const isSelf = data.id === session.user.id;

  return (
    <div className="flex flex-col gap-6">
      <BackToTeam />
      <MemberTicket member={data} isSelf={isSelf} />
      {/* Re-key so the form starts from the saved values after each save. */}
      <DetailsSection
        key={`${data.id}:${data.role}:${data.full_name}:${data.email ?? ""}:${data.branches.map((b) => b.id).join(",")}`}
        member={data}
        branches={session.branches}
        isSelf={isSelf}
      />
      <AccessSection member={data} isSelf={isSelf} />
    </div>
  );
}

function MemberTicket({
  member,
  isSelf,
}: {
  member: AdminUser;
  isSelf: boolean;
}) {
  const { t, intlLocale } = useI18n();
  const locked = isLocked(member.locked_until, new Date());
  const lastSignIn = member.last_login_at
    ? new Intl.DateTimeFormat(intlLocale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(member.last_login_at))
    : t.common.never;

  return (
    <Ticket
      className="animate-slip-in"
      head={
        <div className="flex items-start gap-4">
          <StaffAvatar id={member.id} name={member.full_name} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[1.8rem] leading-[1.08] text-ink text-balance">
              {member.full_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Chip
                size="sm"
                variant="soft"
                color={member.role === "admin" ? "accent" : "default"}
                className="font-semibold"
              >
                {member.role === "admin" ? t.roles.admin : t.roles.staff}
              </Chip>
              {isSelf ? (
                <span className="eyebrow rounded-full bg-seal-tint px-2 py-0.5 text-[0.65rem] text-seal">
                  {t.common.you}
                </span>
              ) : null}
            </div>
            <p className="mt-2 font-mono text-[0.95rem] tracking-wide text-ink-soft">
              {formatIndianMobile(member.phone)}
            </p>
            {member.email ? (
              <p className="truncate text-[0.9rem] text-muted">
                {member.email}
              </p>
            ) : null}
            <MemberStatusChips member={member} className="mt-3" />
          </div>
        </div>
      }
      stub={
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="eyebrow">{t.team.detail.lastSignIn}</span>
            <span className="text-right text-[0.95rem] font-semibold text-ink">
              {lastSignIn}
            </span>
          </div>
          {locked ? (
            <p className="flex items-start gap-2.5 rounded-2xl bg-brick-tint px-4 py-3 text-[0.92rem] font-medium text-brick">
              <LockKeyhole size={18} className="mt-0.5 shrink-0" aria-hidden />
              {t.team.detail.locked}
            </p>
          ) : null}
        </div>
      }
    />
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton className="h-8 w-24 rounded-full" />
      <Slip className="flex items-start gap-4 p-5">
        <Skeleton className="size-20 rounded-full" />
        <div className="flex flex-1 flex-col gap-3 pt-1">
          <Skeleton className="h-6 w-3/5 rounded-md" />
          <Skeleton className="h-4 w-2/5 rounded-md" />
          <Skeleton className="h-4 w-1/2 rounded-md" />
        </div>
      </Slip>
      <Slip className="flex flex-col gap-4 p-5">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-11 w-full rounded-full" />
      </Slip>
    </div>
  );
}
