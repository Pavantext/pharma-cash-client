"use client";

import { Button, Skeleton } from "@heroui/react";
import { AlertCircle, Check } from "lucide-react";
import type { ReactNode } from "react";
import { Slip } from "@/components/shared/slip";
import { cn } from "@/lib/utils";

/** Inline error on a form or screen. */
export function FormAlert({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-2xl bg-brick-tint px-4 py-3 text-[0.95rem] font-medium text-brick animate-rise",
        className,
      )}
    >
      <AlertCircle size={20} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/** Live checklist, e.g. password rules. Each tick "pops" when it becomes true. */
export function RuleChecklist({
  items,
}: {
  items: { id: string; label: string; ok: boolean }[];
}) {
  return (
    <ul className="flex flex-col gap-2" aria-live="polite">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "flex items-center gap-3 text-[0.95rem] transition-colors",
            item.ok ? "text-leaf" : "text-muted",
          )}
        >
          <span
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px]",
              item.ok ? "border-leaf bg-leaf text-slip" : "border-rule",
            )}
          >
            {item.ok ? (
              <Check size={14} strokeWidth={3.5} className="animate-tick" />
            ) : null}
          </span>
          <span className={item.ok ? "font-semibold" : undefined}>
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Empty list: an empty medicine bottle, a line of text and an action. */
export function EmptyState({
  title,
  hint,
  action,
}: {
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Slip
      variant="dashed"
      className="flex flex-col items-center gap-3 px-6 py-10 text-center"
    >
      <svg
        width="64"
        height="72"
        viewBox="0 0 64 72"
        aria-hidden="true"
        className="text-rule"
      >
        <rect x="18" y="4" width="28" height="10" rx="3" fill="currentColor" />
        <rect
          x="10"
          y="16"
          width="44"
          height="52"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <rect
          x="17"
          y="30"
          width="30"
          height="20"
          rx="3"
          fill="var(--seal-tint)"
        />
        <path
          d="M32 35v10M27 40h10"
          stroke="var(--seal)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
      <p className="font-display text-xl text-ink">{title}</p>
      {hint ? <p className="max-w-xs text-muted">{hint}</p> : null}
      {action}
    </Slip>
  );
}

/** Loading placeholder shaped like a list of slips. */
export function SlipListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <Slip key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5 rounded-md" />
            <Skeleton className="h-3 w-3/5 rounded-md" />
          </div>
        </Slip>
      ))}
    </div>
  );
}

/** Full-screen loading/error states, e.g. while restoring the session. */
export function ScreenMessage({
  title,
  body,
  onRetry,
  retryLabel,
}: {
  title: ReactNode;
  body?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      {body ? <p className="max-w-sm text-muted">{body}</p> : null}
      {onRetry ? (
        <Button variant="primary" onPress={onRetry} className="mt-2 px-8">
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
