"use client";

import { useEffect, useState } from "react";
import { RequestIds } from "@/lib/money/request-ids";

/**
 * Idempotency keys for one screen's money submissions: retrying the same details
 * reuses the key, anything new gets a fresh one (see RequestIds).
 */
export function useRequestIds(): RequestIds {
  const [ids] = useState(() => new RequestIds());
  return ids;
}

/** The current time, ticking every `intervalMs` while `enabled` (countdowns). */
export function useNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}

/** Seconds left until `deadline` (epoch ms), ticking each second; 0 once passed. */
export function useSecondsLeft(deadline: number | null): number {
  const now = useNow(1000, deadline !== null);
  if (deadline === null) return 0;
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
