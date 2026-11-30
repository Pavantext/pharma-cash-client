import type { AdminUser, Branch, BranchSummary, User } from "@/lib/api/types";

export type SetupStepId = "branches" | "staff" | "passwords" | "google";
export type SetupStep = { id: SetupStepId; done: boolean; href: string };

/** The owner's onboarding checklist, derived from what the API already returns. */
export function setupChecklist(input: {
  me: User;
  branches: Branch[];
  team: AdminUser[];
}): SetupStep[] {
  const staff = input.team.filter((u) => u.role === "staff" && u.is_active);
  return [
    {
      id: "branches",
      done: input.branches.some((b) => b.is_active),
      href: "/staff/branches",
    },
    { id: "staff", done: staff.length > 0, href: "/staff/team" },
    {
      id: "passwords",
      done: staff.length > 0 && staff.every((u) => !u.must_change_password),
      href: "/staff/team",
    },
    { id: "google", done: input.me.google_linked, href: "/staff/me" },
  ];
}

export type BranchHeadcount = { branch: BranchSummary; count: number };

/** Active staff per branch, for the owner's "team at a glance" row. */
export function headcountByBranch(
  branches: Branch[],
  team: AdminUser[],
): BranchHeadcount[] {
  return branches
    .filter((b) => b.is_active)
    .map((branch) => ({
      branch,
      count: team.filter(
        (u) =>
          u.is_active &&
          u.role === "staff" &&
          u.branches.some((b) => b.id === branch.id),
      ).length,
    }));
}
