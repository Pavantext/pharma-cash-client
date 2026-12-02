"use client";

import { type ReactNode, useState } from "react";
import { ChoiceChips } from "@/components/shared/choice-chips";
import { TextInputField } from "@/components/shared/form-fields";
import { fmt } from "@/lib/i18n";
import { formatRupees, parseRupees, rupeesInput } from "@/lib/money/format";
import { cn, haptic } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type AmountPickerProps = {
  label: string;
  /** Paise, or null while nothing valid is chosen. */
  value: number | null;
  onChange: (paise: number | null) => void;
  /** Quick amounts, in paise. */
  presets: number[];
  /** Adds an "All ₹X" chip (e.g. everything the customer has ready). */
  allPaise?: number | null;
  error?: string;
  hint?: ReactNode;
  isDisabled?: boolean;
};

const CUSTOM = "custom";
const ALL = "all";

/** Big rupee amount with quick chips and an "other amount" field. */
export function AmountPicker({
  label,
  value,
  onChange,
  presets,
  allPaise,
  error,
  hint,
  isDisabled,
}: AmountPickerProps) {
  const { t } = useI18n();
  const [custom, setCustom] = useState<string | null>(null);
  const showAll = typeof allPaise === "number" && allPaise > 0;

  let selected: string | null = null;
  if (custom !== null) selected = CUSTOM;
  else if (value !== null && showAll && value === allPaise) selected = ALL;
  else if (value !== null && presets.includes(value)) selected = String(value);

  const options = [
    ...presets.map((paise) => ({
      id: String(paise),
      label: formatRupees(paise),
    })),
    ...(showAll
      ? [
          {
            id: ALL,
            label: fmt(t.counter.all, { amount: formatRupees(allPaise) }),
          },
        ]
      : []),
    { id: CUSTOM, label: t.counter.otherAmount },
  ];

  return (
    <div className="flex flex-col gap-3">
      <span className="label text-[0.95rem]">{label}</span>
      <output
        aria-live="polite"
        className={cn(
          "font-display block text-[3.4rem] leading-none tracking-tight tabular-nums",
          value ? "text-ink" : "text-rule",
        )}
      >
        {formatRupees(value ?? 0)}
      </output>
      <ChoiceChips
        label={label}
        options={options}
        value={selected}
        isDisabled={isDisabled}
        onChange={(id) => {
          haptic(8);
          if (id === CUSTOM) {
            setCustom(value ? rupeesInput(value) : "");
            return;
          }
          setCustom(null);
          onChange(id === ALL ? (allPaise ?? null) : Number(id));
        }}
      />
      {custom !== null ? (
        <TextInputField
          label={t.counter.otherAmount}
          value={custom}
          onChange={(text) => {
            setCustom(text);
            onChange(parseRupees(text));
          }}
          inputMode="decimal"
          placeholder="0"
          maxLength={10}
          mono
          autoFocus
          isDisabled={isDisabled}
        />
      ) : null}
      {error ? (
        <p role="alert" className="text-[0.95rem] font-medium text-brick">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[0.92rem] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
