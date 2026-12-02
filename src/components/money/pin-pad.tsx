"use client";

import { Button } from "@heroui/react";
import { Delete } from "lucide-react";
import { fmt } from "@/lib/i18n";
import { cn, haptic } from "@/lib/utils";
import { useI18n } from "@/providers/locale-provider";

type PinPadProps = {
  label: string;
  length: number;
  value: string;
  onChange: (value: string) => void;
  /** Called once the last digit is in. */
  onComplete?: (value: string) => void;
  isDisabled?: boolean;
  error?: string;
};

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const keyClass =
  "tap min-h-16 w-full rounded-2xl bg-paper-deep/60 font-display text-[1.8rem] text-ink hover:bg-paper-deep";

/**
 * Masked PIN entry with its own keypad: nothing is shown on screen and no system
 * keyboard pops up, so it's safe to hand the phone across the counter.
 */
export function PinPad({
  label,
  length,
  value,
  onChange,
  onComplete,
  isDisabled,
  error,
}: PinPadProps) {
  const { t } = useI18n();

  const press = (digit: string) => {
    if (isDisabled || value.length >= length) return;
    haptic(8);
    const next = `${value}${digit}`;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <fieldset
      className="flex flex-col items-center gap-5"
      disabled={isDisabled}
    >
      <legend className="label mb-4 w-full text-center text-[1rem]">
        {label}
      </legend>
      <div className="flex gap-4" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed number of dots
            key={i}
            className={cn(
              "size-4 rounded-full border-2 transition-transform duration-150",
              i < value.length
                ? "scale-110 border-ink-green bg-ink-green"
                : "border-rule",
              error && "border-brick",
            )}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {fmt(t.pinPad.digitsEntered, { count: value.length, total: length })}
      </p>
      <div className="grid w-full max-w-[18rem] grid-cols-3 gap-3">
        {DIGITS.map((digit) => (
          <Button
            key={digit}
            variant="ghost"
            className={keyClass}
            isDisabled={isDisabled}
            onPress={() => press(digit)}
          >
            {digit}
          </Button>
        ))}
        <span aria-hidden="true" />
        <Button
          variant="ghost"
          className={keyClass}
          isDisabled={isDisabled}
          onPress={() => press("0")}
        >
          0
        </Button>
        <Button
          variant="ghost"
          aria-label={t.pinPad.delete}
          className={cn(keyClass, "bg-transparent")}
          isDisabled={isDisabled || value.length === 0}
          onPress={() => onChange(value.slice(0, -1))}
        >
          <Delete size={26} aria-hidden="true" />
        </Button>
      </div>
      {error ? (
        <p
          role="alert"
          className="text-center text-[0.95rem] font-medium text-brick"
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
