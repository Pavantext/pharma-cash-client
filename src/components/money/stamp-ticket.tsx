"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { SealStamp } from "@/components/shared/seal-stamp";
import { Ticket } from "@/components/shared/slip";
import { useI18n } from "@/providers/locale-provider";

type StampTicketProps = {
  /** Word on the stamp ring, e.g. "Given". */
  stamp: string;
  /** When it happened (stamp shows the day and month). */
  at: string;
  title: ReactNode;
  lines: ReactNode[];
  /** Buttons under the tear line. */
  actions: ReactNode;
};

/** The receipt after money moves: a ticket with a freshly inked stamp. */
export function StampTicket({
  stamp,
  at,
  title,
  lines,
  actions,
}: StampTicketProps) {
  const { intlLocale } = useI18n();
  const date = new Date(at);
  const day = new Intl.DateTimeFormat(intlLocale, { day: "numeric" }).format(
    date,
  );
  const month = new Intl.DateTimeFormat(intlLocale, { month: "short" })
    .format(date)
    .toUpperCase();

  // Move focus to the result so screen readers announce it and keyboards start here.
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="animate-slip-in">
      <Ticket
        headClassName="relative min-h-[11rem] pr-28"
        head={
          <>
            <p className="eyebrow">{stamp}</p>
            <h2
              ref={titleRef}
              tabIndex={-1}
              className="mt-2 font-display text-[2.4rem] leading-[1.05] text-ink text-balance outline-none"
            >
              {title}
            </h2>
            <div className="mt-2 flex flex-col gap-0.5 text-ink-soft">
              {lines.map((line, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static lines
                <p key={i}>{line}</p>
              ))}
            </div>
            <SealStamp
              ring={stamp}
              center={day}
              caption={month}
              size={104}
              animate
              className="absolute top-3 right-3"
            />
          </>
        }
        stub={<div className="flex flex-col gap-2">{actions}</div>}
      />
    </div>
  );
}
