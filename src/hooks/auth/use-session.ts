"use client";

import { useQuery } from "@tanstack/react-query";
import { loadSession } from "@/lib/api/auth";
import { queryKeys } from "@/lib/api/queryKeys";

export function useSession() {
  const query = useQuery({
    queryKey: queryKeys.auth.session,
    queryFn: loadSession,
    staleTime: 1000 * 60 * 5,
    gcTime: Number.POSITIVE_INFINITY,
  });
  return {
    session: query.data ?? null,
    isLoading: query.isPending,
    isSignedOut: query.isSuccess && query.data === null,
    error: query.error,
    refetch: query.refetch,
  };
}
