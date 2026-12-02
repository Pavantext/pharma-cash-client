"use client";

import { InputOTP, REGEXP_ONLY_DIGITS } from "@heroui/react";

type CodeFieldProps = {
  label: string;
  length: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  isInvalid?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
};

/** One-time code boxes (WhatsApp codes). Phones offer to paste the code from the message. */
export function CodeField({
  label,
  length,
  value,
  onChange,
  onComplete,
  isInvalid,
  isDisabled,
  autoFocus,
}: CodeFieldProps) {
  const half = Math.ceil(length / 2);
  const slots = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, i) => (
      <InputOTP.Slot
        // biome-ignore lint/suspicious/noArrayIndexKey: slots are positions, fixed per length
        key={from + i}
        index={from + i}
        className="size-12 text-[1.4rem] font-semibold sm:size-14"
      />
    ));

  return (
    <div className="flex flex-col gap-2">
      <span className="label text-[0.95rem]">{label}</span>
      <InputOTP
        aria-label={label}
        maxLength={length}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        pattern={REGEXP_ONLY_DIGITS}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      >
        <InputOTP.Group>{slots(0, half)}</InputOTP.Group>
        <InputOTP.Separator />
        <InputOTP.Group>{slots(half, length)}</InputOTP.Group>
      </InputOTP>
    </div>
  );
}
