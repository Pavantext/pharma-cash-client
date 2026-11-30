"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBranch, listBranches, updateBranch } from "@/lib/api/branches";
import { queryKeys } from "@/lib/api/queryKeys";
import type {
  BranchFilters,
  CreateBranchPayload,
  UpdateBranchPayload,
} from "@/lib/api/types";

export function useBranches(
  filters: BranchFilters,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: queryKeys.branches.list(filters),
    queryFn: () => listBranches(filters),
    enabled: options?.enabled ?? true,
  });
}

function useInvalidateBranchData() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
    // Branch names and status also appear in the session and on team members.
    void queryClient.invalidateQueries({ queryKey: queryKeys.auth.session });
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  };
}

export function useCreateBranch() {
  const invalidate = useInvalidateBranchData();
  return useMutation({
    mutationFn: (payload: CreateBranchPayload) => createBranch(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateBranch() {
  const invalidate = useInvalidateBranchData();
  return useMutation({
    mutationFn: (input: { id: string; payload: UpdateBranchPayload }) =>
      updateBranch(input.id, input.payload),
    onSuccess: invalidate,
  });
}
