"use client";

import { Button, Chip, Switch } from "@heroui/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyState,
  FormAlert,
  SlipListSkeleton,
} from "@/components/shared/feedback";
import { PageHeader } from "@/components/shared/page-header";
import { Ticket } from "@/components/shared/slip";
import { AdminOnly } from "@/components/staff/admin-only";
import { useBranches } from "@/hooks/branches/use-branches";
import { useErrorMessage } from "@/hooks/shared/use-error-message";
import type { Branch } from "@/lib/api/types";
import { fmt } from "@/lib/i18n";
import { formatIndianMobile } from "@/lib/validations/phone";
import { useI18n } from "@/providers/locale-provider";
import { BranchSheet } from "./branch-sheet";

export function BranchesScreen() {
  return (
    <AdminOnly>
      <BranchesContent />
    </AdminOnly>
  );
}

type SheetState = { isOpen: boolean; branch: Branch | null; seq: number };

function BranchesContent() {
  const { t } = useI18n();
  const errorText = useErrorMessage();
  const [showClosed, setShowClosed] = useState(false);
  const branches = useBranches({ include_inactive: showClosed });
  const [sheet, setSheet] = useState<SheetState>({
    isOpen: false,
    branch: null,
    seq: 0,
  });

  const openSheet = (branch: Branch | null) =>
    setSheet((current) => ({ isOpen: true, branch, seq: current.seq + 1 }));

  const addButton = (
    <Button variant="primary" onPress={() => openSheet(null)} className="px-5">
      <Plus size={18} strokeWidth={2.6} />
      {t.branches.add}
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t.branches.title}
        subtitle={
          branches.data
            ? fmt(t.branches.subtitle, { count: branches.data.length })
            : undefined
        }
        actions={addButton}
      />

      <Switch
        isSelected={showClosed}
        onChange={setShowClosed}
        className="flex min-h-12 items-center gap-3 self-start rounded-full px-1"
      >
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Content className="font-semibold text-ink-soft">
          {t.branches.showClosed}
        </Switch.Content>
      </Switch>

      {branches.isPending ? (
        <SlipListSkeleton rows={4} />
      ) : branches.error ? (
        <FormAlert>{errorText(branches.error)}</FormAlert>
      ) : branches.data.length === 0 ? (
        <EmptyState title={t.branches.empty} action={addButton} />
      ) : (
        <ul className="flex flex-col gap-4">
          {branches.data.map((branch, index) => (
            <li
              key={branch.id}
              className="animate-slip-in"
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <BranchTicket branch={branch} onOpen={() => openSheet(branch)} />
            </li>
          ))}
        </ul>
      )}

      <BranchSheet
        key={`${sheet.branch?.id ?? "new"}-${sheet.seq}`}
        isOpen={sheet.isOpen}
        onOpenChange={(isOpen) =>
          setSheet((current) => ({ ...current, isOpen }))
        }
        branch={sheet.branch}
      />
    </div>
  );
}

function BranchTicket({
  branch,
  onOpen,
}: {
  branch: Branch;
  onOpen: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="tap relative">
      <Ticket
        className={branch.is_active ? undefined : "opacity-70"}
        head={
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-[1.5rem] leading-tight text-ink">
              {branch.name}
            </p>
            <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
              {branch.is_main ? (
                <Chip
                  size="sm"
                  variant="soft"
                  className="bg-seal-tint font-semibold text-seal"
                >
                  {t.branches.main}
                </Chip>
              ) : null}
              {branch.is_active ? null : (
                <Chip
                  size="sm"
                  variant="soft"
                  className="bg-brick-tint font-semibold text-brick"
                >
                  {t.branches.closed}
                </Chip>
              )}
            </div>
          </div>
        }
        stub={
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="text-ink-soft">{branch.area}</span>
            <span className="flex flex-wrap items-center gap-x-3 font-mono text-[0.85rem] tracking-wide text-muted">
              <span>Rx {branch.code}</span>
              {branch.phone ? (
                <span>{formatIndianMobile(branch.phone)}</span>
              ) : null}
            </span>
          </div>
        }
      />
      {/* The whole ticket is the tap target; a real button keeps it keyboard-accessible. */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${t.common.edit}: ${branch.name}`}
        className="absolute inset-0 rounded-[1.25rem]"
      />
    </div>
  );
}
