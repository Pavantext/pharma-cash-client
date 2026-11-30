"use client";

import { Skeleton } from "@heroui/react";
import { ArrowRight, Users } from "lucide-react";
import Link from "next/link";
import { FormAlert } from "@/components/shared/feedback";
import { Slip } from "@/components/shared/slip";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useBranches } from "@/hooks/branches/use-branches";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useTeamList } from "@/hooks/team/use-team";
import { fmt } from "@/lib/i18n";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { headcountByBranch } from "@/lib/staff/setup";
import { useI18n } from "@/providers/locale-provider";
import { textLinkClass } from "./link-styles";

/** Owner view: how many active staff each open branch has. */
export function TeamGlanceSection() {
  const { t } = useI18n();
  const { user } = useStaffSession();
  const isAdmin = user.role === "admin";
  const branches = useBranches({}, { enabled: isAdmin });
  const team = useTeamList({}, { enabled: isAdmin });
  const errorText = useErrorMessage();

  if (!isAdmin) return null;

  const rows =
    branches.data && team.data
      ? headcountByBranch(branches.data, team.data)
      : null;

  return (
    <section aria-labelledby="team-glance-title">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 id="team-glance-title" className="eyebrow">
          {t.home.teamTitle}
        </h2>
        <Link href={STAFF_ROUTES.team} className={textLinkClass}>
          {t.home.openTeam}
          <ArrowRight size={16} />
        </Link>
      </div>

      {branches.error || team.error ? (
        <FormAlert>{errorText(branches.error ?? team.error)}</FormAlert>
      ) : (
        <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
          {rows
            ? rows.map(({ branch, count }, index) => (
                <li
                  key={branch.id}
                  className="w-[11.5rem] shrink-0 snap-start animate-slip-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <Link
                    href={STAFF_ROUTES.team}
                    className="tap block h-full rounded-[1.25rem]"
                  >
                    <Slip className="flex h-full flex-col gap-3 p-4">
                      <div className="min-w-0">
                        <p className="truncate font-display text-[1.15rem] leading-tight text-ink">
                          {branch.name}
                        </p>
                        <p className="truncate text-[0.9rem] text-muted">
                          {branch.area}
                        </p>
                      </div>
                      <p className="mt-auto flex items-center gap-2 border-t border-dashed border-rule pt-3 font-semibold text-ink-green">
                        <Users size={18} aria-hidden="true" />
                        {fmt(t.home.staffCount, { count })}
                      </p>
                    </Slip>
                  </Link>
                </li>
              ))
            : [0, 1, 2].map((placeholder) => (
                <li key={placeholder} className="w-[11.5rem] shrink-0">
                  <Slip className="flex flex-col gap-3 p-4" aria-busy="true">
                    <Skeleton className="h-4 w-3/4 rounded-md" />
                    <Skeleton className="h-3 w-1/2 rounded-md" />
                    <Skeleton className="mt-3 h-4 w-2/3 rounded-md" />
                  </Slip>
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}
