"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserFilters,
} from "@/lib/api/types";
import {
  createUser,
  getUser,
  listUsers,
  resetUserPassword,
  revokeUserSessions,
  updateUser,
} from "@/lib/api/users";

export function useTeamList(
  filters: UserFilters,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => listUsers(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useTeamMember(id: string | null) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ""),
    queryFn: () => getUser(id ?? ""),
    enabled: Boolean(id),
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  });
}

export function useUpdateMember(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateUserPayload) => updateUser(id, payload),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.users.detail(id), user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

export function useResetMemberPassword(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newPassword: string) => resetUserPassword(id, newPassword),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  });
}

export function useRevokeMemberSessions(id: string) {
  return useMutation({ mutationFn: () => revokeUserSessions(id) });
}
