"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type SealStampProps = {
  /** Text running around the ring, e.g. "ON DUTY". */
  ring: string;
  /** Big text in the middle (e.g. the day: "30"). */
  center: string;
  /** Small text under the center (e.g. the month: "NOV"). */
  caption?: string;
  size?: number;
  /** Play the "thunk" animation when it appears. */
  animate?: boolean;
  className?: string;
};

const RING_RADIUS = 39;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS * 0.97;

/**
 * A saffron rubber stamp, slightly rough at the edges like real ink on paper.
 * Used when an employee goes on duty at a branch — the app's signature moment.
 */
export function SealStamp({
  ring,
  center,
  caption,
  size = 112,
  animate = false,
  className,
}: SealStampProps) {
  const id = useId().replace(/:/g, "");
  const pathId = `ring-${id}`;
  const filterId = `rough-${id}`;
  const ringText = `${ring.toLocaleUpperCase()} • PHARMACASH • `;

  return (
    <span
      className={cn("relative inline-block text-seal", className)}
      style={{ width: size, height: size }}
    >
      {animate ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-seal/25 animate-ink"
        />
      ) : null}
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        role="img"
        aria-label={`${ring} ${center} ${caption ?? ""}`.trim()}
        className={cn(
          "relative mix-blend-multiply",
          animate ? "animate-stamp" : "-rotate-12",
        )}
      >
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.75"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" />
          </filter>
          <path
            id={pathId}
            d={`M60,60 m-${RING_RADIUS},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 ${RING_RADIUS * 2},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 -${RING_RADIUS * 2},0`}
          />
        </defs>
        <g filter={`url(#${filterId})`} opacity="0.92">
          <circle
            cx="60"
            cy="60"
            r="55"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.6"
          />
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle
            cx="60"
            cy="60"
            r="31"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <text
            fill="currentColor"
            fontFamily="var(--app-font-mono)"
            fontSize="9.6"
            fontWeight="600"
            letterSpacing="1.5"
          >
            <textPath
              href={`#${pathId}`}
              textLength={RING_LENGTH}
              lengthAdjust="spacing"
            >
              {ringText}
            </textPath>
          </text>
          <text
            x="60"
            y={caption ? 63 : 68}
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--app-font-display)"
            fontSize={center.length > 3 ? 15 : 24}
            fontWeight="700"
          >
            {center}
          </text>
          {caption ? (
            <text
              x="60"
              y="77"
              textAnchor="middle"
              fill="currentColor"
              fontFamily="var(--app-font-mono)"
              fontSize="9"
              fontWeight="600"
              letterSpacing="2"
            >
              {caption}
            </text>
          ) : null}
        </g>
      </svg>
    </span>
  );
}
