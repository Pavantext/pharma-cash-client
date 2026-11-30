"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changePassword, selectBranch } from "@/lib/api/auth";
import { queryKeys } from "@/lib/api/queryKeys";
import type { ChangePasswordPayload } from "@/lib/api/types";

export function useSelectBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (branchId: string) => selectBranch(branchId),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.auth.session, session);
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => changePassword(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.session }),
  });
}
