"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login, loginWithGoogle } from "@/lib/api/auth";
import { queryKeys } from "@/lib/api/queryKeys";
import type { LoginPayload } from "@/lib/api/types";

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.auth.session, session);
    },
  });
}

export function useGoogleLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (idToken: string) => loginWithGoogle({ id_token: idToken }),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.auth.session, session);
    },
  });
}
