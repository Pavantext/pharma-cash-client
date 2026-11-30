"use client";

import { Tag, TagGroup } from "@heroui/react";
import { Check } from "lucide-react";
import type { BranchSummary } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type BranchChipsProps = {
  label: string;
  branches: BranchSummary[];
  selected: string[];
  onChange: (ids: string[]) => void;
  isDisabled?: boolean;
  error?: string;
};

/** Multi-select branch chips (which branches a staff member can work at). */
export function BranchChips({
  label,
  branches,
  selected,
  onChange,
  isDisabled,
  error,
}: BranchChipsProps) {
  return (
    <div className="flex flex-col gap-2">
      <TagGroup
        aria-label={label}
        selectionMode="multiple"
        selectedKeys={new Set<string>(selected)}
        onSelectionChange={(keys) => {
          if (keys === "all") {
            onChange(branches.map((b) => b.id));
            return;
          }
          onChange([...keys].map(String));
        }}
        disabledKeys={isDisabled ? branches.map((b) => b.id) : undefined}
      >
        <span className="label mb-1 block text-[0.95rem]">{label}</span>
        <TagGroup.List className="flex flex-wrap gap-2">
          {branches.map((branch) => (
            <Tag
              key={branch.id}
              id={branch.id}
              textValue={branch.name}
              className={cn(
                "group tap inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-rule bg-slip px-4 text-[0.95rem] font-semibold text-ink-soft",
                "data-[selected=true]:border-ink-green data-[selected=true]:bg-ink-green data-[selected=true]:text-slip",
              )}
            >
              <Check
                size={16}
                strokeWidth={3}
                className="hidden group-data-[selected=true]:block"
              />
              {branch.name}
            </Tag>
          ))}
        </TagGroup.List>
      </TagGroup>
      {error ? (
        <p className="text-[0.9rem] font-medium text-brick">{error}</p>
      ) : null}
    </div>
  );
}
