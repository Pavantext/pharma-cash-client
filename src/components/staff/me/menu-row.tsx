import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MenuRowProps = {
  icon: ReactNode;
  title: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "danger";
  className?: string;
} & ({ href: string; onPress?: never } | { href?: never; onPress: () => void });

const ROW_CLASS =
  "tap flex min-h-16 w-full items-center gap-4 px-5 py-3 text-left hover:bg-paper/60";

/** A big tappable row in a settings-style list. */
export function MenuRow({
  icon,
  title,
  hint,
  tone = "default",
  className,
  ...action
}: MenuRowProps) {
  const content = (
    <>
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          tone === "danger"
            ? "bg-brick-tint text-brick"
            : "bg-ink-green-tint text-ink-green",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block font-semibold",
            tone === "danger" ? "text-brick" : "text-ink",
          )}
        >
          {title}
        </span>
        {hint ? (
          <span className="mt-0.5 block text-[0.9rem] text-muted text-pretty">
            {hint}
          </span>
        ) : null}
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </>
  );

  if (action.href !== undefined) {
    return (
      <Link href={action.href} className={cn(ROW_CLASS, className)}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={action.onPress}
      className={cn(ROW_CLASS, className)}
    >
      {content}
    </button>
  );
}

/** One slip holding several MenuRows, separated by dashed rules. */
export function MenuGroup({ children }: { children: ReactNode }) {
  return (
    <div className="slip divide-y divide-dashed divide-rule overflow-hidden rounded-[1.25rem]">
      {children}
    </div>
  );
}
