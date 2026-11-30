"use client";

import { Chip } from "@heroui/react";
import type { AdminUser } from "@/lib/api/types";
import { isLocked } from "@/lib/staff/people";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type ChipColor = "warning" | "danger" | "default" | "accent";

/** Little ink labels for a member's account state. Theme colours map to turmeric, brick, etc. */
export function MemberStatusChips({
  member,
  className,
}: {
  member: AdminUser;
  className?: string;
}) {
  const { t } = useI18n();
  const chips: { id: string; label: string; color: ChipColor }[] = [];
  if (!member.is_active) {
    chips.push({
      id: "inactive",
      label: t.team.status.inactive,
      color: "default",
    });
  }
  if (isLocked(member.locked_until, new Date())) {
    chips.push({ id: "locked", label: t.team.status.locked, color: "danger" });
  }
  if (member.must_change_password) {
    chips.push({
      id: "temp",
      label: t.team.status.tempPassword,
      color: "warning",
    });
  }
  if (member.google_linked) {
    chips.push({ id: "google", label: t.team.status.google, color: "accent" });
  }
  if (chips.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {chips.map((chip) => (
        <Chip
          key={chip.id}
          size="sm"
          variant="soft"
          color={chip.color}
          className="font-semibold"
        >
          {chip.label}
        </Chip>
      ))}
    </div>
  );
}
