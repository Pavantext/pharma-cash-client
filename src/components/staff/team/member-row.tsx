"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { StaffAvatar } from "@/components/shared/staff-avatar";
import type { AdminUser } from "@/lib/api/types";
import { STAFF_ROUTES } from "@/lib/staff/routing";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { MemberStatusChips } from "./status-chips";

type MemberRowProps = {
  member: AdminUser;
  isSelf: boolean;
  index: number;
};

export function MemberRow({ member, isSelf, index }: MemberRowProps) {
  const { t } = useI18n();
  const branchNames =
    member.role === "admin"
      ? t.me.allBranches
      : member.branches.map((branch) => branch.name).join(" · ");

  return (
    <li
      className="animate-slip-in"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <Link
        href={STAFF_ROUTES.member(member.id)}
        className="slip tap flex min-h-[4.5rem] items-center gap-4 p-4 outline-none"
      >
        <StaffAvatar
          id={member.id}
          name={member.full_name}
          className={member.is_active ? undefined : "opacity-50 grayscale"}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-display text-[1.15rem] leading-tight text-ink">
              {member.full_name}
            </span>
            {isSelf ? (
              <span className="eyebrow shrink-0 rounded-full bg-seal-tint px-2 py-0.5 text-[0.65rem] text-seal">
                {t.common.you}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 font-mono text-[0.85rem] tracking-wide text-ink-soft">
            {formatIndianMobile(member.phone)}
          </p>
          {branchNames ? (
            <p className="mt-0.5 truncate text-[0.9rem] text-muted">
              {branchNames}
            </p>
          ) : null}
          <MemberStatusChips member={member} className="mt-2" />
        </div>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
  );
}
