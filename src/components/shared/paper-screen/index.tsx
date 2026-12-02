import { BrandSeal } from "@/components/shared/brand-mark";

/** Plain paper while we check whether this device is already signed in. */
export function PaperScreen() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy="true">
      <BrandSeal size={56} className="animate-pulse" />
    </div>
  );
}

/** A large, faint outline of the PharmaCash seal behind the header. */
export function Watermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 300"
      className="pointer-events-none absolute -top-16 -right-24 size-[22rem] rotate-[-14deg] text-ink-green opacity-[0.07] sm:-right-10"
    >
      <circle
        cx="150"
        cy="150"
        r="140"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      />
      <circle
        cx="150"
        cy="150"
        r="124"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="6 7"
      />
      <circle
        cx="150"
        cy="150"
        r="84"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="128"
        y="88"
        width="44"
        height="124"
        rx="12"
        fill="currentColor"
      />
      <rect
        x="88"
        y="128"
        width="124"
        height="44"
        rx="12"
        fill="currentColor"
      />
    </svg>
  );
}
