"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getMyWallet,
  getProgram,
  getReportSummary,
  issueToStaff,
  listLedger,
  listStaffWallets,
  recallFromStaff,
  updateProgram,
} from "@/lib/api/money";
import { queryKeys } from "@/lib/api/queryKeys";
import type { LedgerFilters, WalletMovePayload } from "@/lib/api/types";

type Enabled = { enabled?: boolean };

export function useMyWallet(options?: Enabled) {
  return useQuery({
    queryKey: queryKeys.money.myWallet,
    queryFn: getMyWallet,
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useProgram(options?: Enabled) {
  return useQuery({
    queryKey: queryKeys.money.program,
    queryFn: getProgram,
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60_000,
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (maxGivePaise: number | null) => updateProgram(maxGivePaise),
    onSuccess: (program) => {
      queryClient.setQueryData(queryKeys.money.program, program);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.money.myWallet,
      });
    },
  });
}

export function useStaffWallets(options?: Enabled) {
  return useQuery({
    queryKey: queryKeys.money.staffWallets,
    queryFn: listStaffWallets,
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

/** Owner sends PharmaCash to an employee, or takes it back. */
export function useMoveFloat(direction: "issue" | "recall") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: WalletMovePayload;
    }) =>
      direction === "issue"
        ? issueToStaff(userId, payload)
        : recallFromStaff(userId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.money.all }),
  });
}

/** Ledger, newest first, loaded a page at a time with the `before` cursor. */
export function useLedger(filters: LedgerFilters, options?: Enabled) {
  return useInfiniteQuery({
    queryKey: queryKeys.money.ledger(filters),
    queryFn: ({ pageParam }) => listLedger(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_before ?? undefined,
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useReportSummary(days: number, options?: Enabled) {
  return useQuery({
    queryKey: queryKeys.money.report(days),
    queryFn: () => getReportSummary(days),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
  });
}
