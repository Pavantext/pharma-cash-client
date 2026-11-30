"use client";

import type { SessionContext } from "@/lib/api/types";
import { useSession } from "./use-session";

/**
 * The signed-in employee, for screens inside the session gate
 * (`src/app/staff/(session)/**`). The gate only renders its children once a
 * session exists, so this never returns null there.
 */
export function useStaffSession(): SessionContext {
  const { session } = useSession();
  if (!session) {
    throw new Error("useStaffSession used outside StaffSessionGate");
  }
  return session;
}
