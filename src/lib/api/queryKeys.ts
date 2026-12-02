import type { BranchFilters, LedgerFilters, UserFilters } from "./types";

const usersAll = ["users"] as const;
const branchesAll = ["branches"] as const;
const moneyAll = ["money"] as const;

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
  money: {
    all: moneyAll,
    myWallet: [...moneyAll, "me"] as const,
    program: [...moneyAll, "program"] as const,
    staffWallets: [...moneyAll, "staff-wallets"] as const,
    ledgers: () => [...moneyAll, "ledger"] as const,
    ledger: (filters: LedgerFilters) =>
      [...moneyAll, "ledger", filters] as const,
    reports: () => [...moneyAll, "report"] as const,
    report: (days: number) => [...moneyAll, "report", days] as const,
  },
  customer: {
    session: ["customer", "session"] as const,
    config: ["customer", "config"] as const,
    qr: ["customer", "qr"] as const,
  },
};
