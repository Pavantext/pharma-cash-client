import { cn } from "@/lib/utils";

type BrandMarkProps = {
  size?: number;
  withWordmark?: boolean;
  className?: string;
};

/** The PharmaCash seal: a medical cross on an ink-green medallion with a saffron heart. */
export function BrandSeal({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <circle cx="24" cy="24" r="22" fill="var(--ink-green)" />
      <circle
        cx="24"
        cy="24"
        r="18.5"
        fill="none"
        stroke="var(--slip)"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="1.6 2.4"
      />
      <rect
        x="19.5"
        y="12.5"
        width="9"
        height="23"
        rx="2.6"
        fill="var(--slip)"
      />
      <rect
        x="12.5"
        y="19.5"
        width="23"
        height="9"
        rx="2.6"
        fill="var(--slip)"
      />
      <circle cx="24" cy="24" r="3.4" fill="var(--seal)" />
    </svg>
  );
}

export function BrandMark({
  size = 36,
  withWordmark = true,
  className,
}: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandSeal size={size} />
      {withWordmark ? (
        <span
          className="font-display text-ink leading-none"
          style={{ fontSize: size * 0.62 }}
        >
          Pharma
          <span className="font-[780] text-ink-green">Cash</span>
        </span>
      ) : null}
    </span>
  );
}
