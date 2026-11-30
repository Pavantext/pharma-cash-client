"use client";

import { Button, Tag, TagGroup } from "@heroui/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyState,
  FormAlert,
  SlipListSkeleton,
} from "@/components/shared/feedback";
import { PageHeader } from "@/components/shared/page-header";
import { Segmented } from "@/components/shared/segmented";
import { AdminOnly } from "@/components/staff/admin-only";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import { useTeamList } from "@/hooks/team/use-team";
import type { UserFilters, UserRole } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";
import { AddMemberSheet } from "./add-member-sheet";
import { MemberRow } from "./member-row";

const ALL_BRANCHES = "__all";
type RoleFilter = "everyone" | UserRole;

export function TeamScreen() {
  return (
    <AdminOnly>
      <Team />
    </AdminOnly>
  );
}

function Team() {
  const { t } = useI18n();
  const toMessage = useErrorMessage();
  const { user, branches } = useStaffSession();
  const [branchFilter, setBranchFilter] = useState<string>(ALL_BRANCHES);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("everyone");
  const [isAdding, setIsAdding] = useState(false);

  const filters: UserFilters = {
    ...(branchFilter !== ALL_BRANCHES ? { branch_id: branchFilter } : {}),
    ...(roleFilter !== "everyone" ? { role: roleFilter } : {}),
  };
  const team = useTeamList(filters);
  const members = team.data ?? [];

  const addButton = (
    <Button
      variant="primary"
      size="sm"
      className="gap-1.5 px-4"
      onPress={() => setIsAdding(true)}
    >
      <Plus size={18} aria-hidden />
      {t.team.add}
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t.team.title}
        subtitle={
          team.data
            ? fmt(t.team.subtitle, { count: members.length })
            : undefined
        }
        actions={addButton}
      />

      <div className="flex flex-col gap-3">
        <TagGroup
          aria-label={t.nav.branches}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={new Set<string>([branchFilter])}
          onSelectionChange={(keys) => {
            if (keys === "all") return;
            const next = [...keys][0];
            if (next !== undefined) setBranchFilter(String(next));
          }}
        >
          <TagGroup.List
            className={cn(
              "-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1",
              "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            )}
          >
            {[
              { id: ALL_BRANCHES, name: t.team.all },
              ...branches.map((branch) => ({
                id: branch.id,
                name: branch.name,
              })),
            ].map((option) => (
              <Tag
                key={option.id}
                id={option.id}
                textValue={option.name}
                className={cn(
                  "tap inline-flex min-h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border-[1.5px] border-rule bg-slip px-4 text-[0.95rem] font-semibold text-ink-soft",
                  "data-[selected=true]:border-ink-green data-[selected=true]:bg-ink-green data-[selected=true]:text-slip",
                )}
              >
                {option.name}
              </Tag>
            ))}
          </TagGroup.List>
        </TagGroup>

        <Segmented<RoleFilter>
          label={t.team.form.role}
          value={roleFilter}
          onChange={setRoleFilter}
          fullWidth
          options={[
            { id: "everyone", label: t.team.everyone },
            { id: "admin", label: t.team.admins },
            { id: "staff", label: t.team.staff },
          ]}
        />
      </div>

      {team.isError ? <FormAlert>{toMessage(team.error)}</FormAlert> : null}

      {team.isPending ? (
        <SlipListSkeleton rows={4} />
      ) : members.length === 0 && !team.isError ? (
        <EmptyState
          title={t.team.empty}
          hint={t.team.emptyHint}
          action={addButton}
        />
      ) : (
        <ul className="flex flex-col gap-3" aria-busy={team.isFetching}>
          {members.map((member, index) => (
            <MemberRow
              key={member.id}
              member={member}
              isSelf={member.id === user.id}
              index={index}
            />
          ))}
        </ul>
      )}

      <AddMemberSheet
        isOpen={isAdding}
        onOpenChange={setIsAdding}
        branches={branches}
      />
    </div>
  );
}
