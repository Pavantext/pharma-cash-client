import type { SessionContext } from "@/lib/api/types";
import { safeRedirect } from "@/lib/utils";

export const STAFF_ROUTES = {
  home: "/staff",
  login: "/staff/login",
  changePassword: "/staff/change-password",
  branch: "/staff/branch",
  me: "/staff/me",
  team: "/staff/team",
  member: (id: string) => `/staff/team/detail?id=${encodeURIComponent(id)}`,
  branches: "/staff/branches",
  give: "/staff/give",
  collect: "/staff/collect",
  wallet: "/staff/wallet",
  money: "/staff/money",
} as const;

/** Where to send someone right after they sign in (or finish a required step). */
export function nextStaffRoute(
  session: SessionContext,
  redirect?: string | null,
): string {
  if (session.user.must_change_password) return STAFF_ROUTES.changePassword;
  if (!session.active_branch) return STAFF_ROUTES.branch;
  return safeRedirect(redirect) ?? STAFF_ROUTES.home;
}
