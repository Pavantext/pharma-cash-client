import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type SlipProps = ComponentPropsWithoutRef<"div"> & {
  /** "dashed" is for placeholders: features that are coming, empty slots. */
  variant?: "paper" | "dashed" | "ink";
};

/** A paper card — the basic surface of the app. */
export function Slip({ variant = "paper", className, ...props }: SlipProps) {
  return (
    <div
      className={cn(
        "rounded-[1.25rem]",
        variant === "paper" && "slip",
        variant === "dashed" &&
          "border-2 border-dashed border-rule bg-transparent",
        variant === "ink" &&
          "bg-ink-green text-slip shadow-[0_12px_30px_-14px_rgba(14,75,59,0.6)]",
        className,
      )}
      {...props}
    />
  );
}

type TicketProps = {
  head: ReactNode;
  stub?: ReactNode;
  className?: string;
  headClassName?: string;
  stubClassName?: string;
};

/**
 * A prescription ticket: a head and a tear-off stub, notched on both sides of the
 * dashed tear line.
 */
export function Ticket({
  head,
  stub,
  className,
  headClassName,
  stubClassName,
}: TicketProps) {
  if (!stub) {
    return (
      <div className={cn("slip", className)}>
        <div className={cn("p-5", headClassName)}>{head}</div>
      </div>
    );
  }
  return (
    <div className={cn("ticket", className)}>
      <div className={cn("ticket-head px-5 pt-5 pb-4", headClassName)}>
        {head}
      </div>
      <div className={cn("ticket-stub px-5 pt-4 pb-4", stubClassName)}>
        {stub}
      </div>
    </div>
  );
}

/** A row of punched holes, like the edge of a tear-off pad. */
export function Perforation({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("perforation", className)} />;
}
