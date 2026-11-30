"use client";

import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { cn } from "@/lib/utils";

type SegmentedOption<T extends string> = { id: T; label: string };

type SegmentedProps<T extends string> = {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  isDisabled?: boolean;
  fullWidth?: boolean;
  className?: string;
};

/** Single-choice pill switch (roles, filters, language). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled,
  fullWidth,
  className,
}: SegmentedProps<T>) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set<string>([value])}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined) onChange(String(next) as T);
      }}
      isDisabled={isDisabled}
      fullWidth={fullWidth}
      className={cn(
        "rounded-full bg-paper-deep/70 p-1 shadow-[inset_0_1px_2px_rgba(60,45,20,0.08)]",
        className,
      )}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.id}
          id={option.id}
          className={cn(
            "min-h-10 flex-1 rounded-full border-0 bg-transparent px-4 text-[0.95rem] font-semibold text-ink-soft",
            "data-[selected=true]:bg-slip data-[selected=true]:text-ink-green data-[selected=true]:shadow-[0_1px_3px_rgba(60,45,20,0.16)]",
          )}
        >
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
