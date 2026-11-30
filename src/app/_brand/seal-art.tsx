// The BrandSeal drawn for next/og ImageResponse (app icons). Colours are literal
// because CSS variables don't exist when the PNG is rendered.

const INK_GREEN = "#0e4b3b";
const SLIP = "#fffcf5";
const SEAL = "#c8701a";

type SealArtProps = {
  size: number;
  /**
   * "any": round medallion on a transparent background.
   * "full": the medallion's ink fills the whole square (maskable / Apple icons),
   * with the cross kept inside the platform safe zone.
   */
  variant: "any" | "full";
  /** How large the cross+ring are within a full-bleed square (safe zone). */
  contentScale?: number;
};

export function SealArt({ size, variant, contentScale = 0.72 }: SealArtProps) {
  const scale = variant === "full" ? contentScale : 1;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        role="img"
        aria-label="PharmaCash"
      >
        {variant === "full" ? (
          <rect x="0" y="0" width="48" height="48" fill={INK_GREEN} />
        ) : (
          <circle cx="24" cy="24" r="23" fill={INK_GREEN} />
        )}
        <g transform={`translate(24 24) scale(${scale}) translate(-24 -24)`}>
          <circle
            cx="24"
            cy="24"
            r="19"
            fill="none"
            stroke={SLIP}
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="1.6 2.4"
          />
          <rect x="19.5" y="12.5" width="9" height="23" rx="2.6" fill={SLIP} />
          <rect x="12.5" y="19.5" width="23" height="9" rx="2.6" fill={SLIP} />
          <circle cx="24" cy="24" r="3.4" fill={SEAL} />
        </g>
      </svg>
    </div>
  );
}
