import type { BranchFilters, UserFilters } from "./types";

const usersAll = ["users"] as const;
const branchesAll = ["branches"] as const;

export const queryKeys = {
  auth: {
    session: ["auth", "session"] as const,
  },
  users: {
    all: usersAll,
    lists: () => [...usersAll, "list"] as const,
    list: (filters: UserFilters) => [...usersAll, "list", filters] as const,
    detail: (id: string) => [...usersAll, "detail", id] as const,
  },
  branches: {
    all: branchesAll,
    lists: () => [...branchesAll, "list"] as const,
    list: (filters: BranchFilters) =>
      [...branchesAll, "list", filters] as const,
  },
};
