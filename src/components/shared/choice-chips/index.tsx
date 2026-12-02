"use client";

import { Tag, TagGroup } from "@heroui/react";
import { cn } from "@/lib/utils";

type ChoiceChipsProps<T extends string> = {
  label: string;
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  isDisabled?: boolean;
  showLabel?: boolean;
  className?: string;
};

/** Single-choice chips (amount presets, ledger filters). */
export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled,
  showLabel = false,
  className,
}: ChoiceChipsProps<T>) {
  return (
    <TagGroup
      aria-label={label}
      selectionMode="single"
      selectedKeys={new Set<string>(value === null ? [] : [value])}
      onSelectionChange={(keys) => {
        if (keys === "all") return;
        const next = [...keys][0];
        if (next !== undefined) onChange(String(next) as T);
      }}
      disabledKeys={isDisabled ? options.map((o) => o.id) : undefined}
      className={className}
    >
      {showLabel ? (
        <span className="label mb-1 block text-[0.95rem]">{label}</span>
      ) : null}
      <TagGroup.List className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Tag
            key={option.id}
            id={option.id}
            textValue={option.label}
            className={cn(
              "tap inline-flex min-h-12 cursor-pointer items-center rounded-full border-[1.5px] border-rule bg-slip px-4 text-[1rem] font-semibold text-ink-soft tabular-nums",
              "data-[selected=true]:border-ink-green data-[selected=true]:bg-ink-green data-[selected=true]:text-slip",
              "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50",
            )}
          >
            {option.label}
          </Tag>
        ))}
      </TagGroup.List>
    </TagGroup>
  );
}
