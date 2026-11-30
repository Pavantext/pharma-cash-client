"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { useStaffSession } from "@/hooks/auth/use-staff-session";
import { STAFF_ROUTES } from "@/lib/staff/routing";

/** Admin-only screens (Team, Branches). Staff are sent home. The API enforces this too. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useStaffSession();
  const router = useRouter();
  const isAdmin = user.role === "admin";

  useEffect(() => {
    if (!isAdmin) router.replace(STAFF_ROUTES.home);
  }, [isAdmin, router]);

  return isAdmin ? children : null;
}
