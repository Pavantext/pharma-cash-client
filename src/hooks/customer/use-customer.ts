"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api/client";
import {
  activateWallet,
  changePin,
  customerLogout,
  endCustomerSessionLocally,
  getCustomerAuthConfig,
  getQrToken,
  loadCustomerSession,
  pinLogin,
  requestOtp,
  updateCustomer,
  verifyOtp,
} from "@/lib/api/customer";
import { queryKeys } from "@/lib/api/queryKeys";
import type { CustomerLocale, CustomerMe } from "@/lib/api/types";

export function useCustomerConfig() {
  return useQuery({
    queryKey: queryKeys.customer.config,
    queryFn: getCustomerAuthConfig,
    staleTime: 10 * 60_000,
  });
}

/** The signed-in customer and their wallet (one cache entry: balance stays in sync). */
export function useCustomerSession() {
  const query = useQuery({
    queryKey: queryKeys.customer.session,
    queryFn: loadCustomerSession,
    staleTime: 30_000,
    gcTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: true,
  });
  const endedMidRequest =
    !query.data &&
    query.error instanceof ApiClientError &&
    query.error.statusCode === 401;
  return {
    me: query.data ?? null,
    isLoading: query.isPending,
    isSignedOut: (query.isSuccess && query.data === null) || endedMidRequest,
    error: query.error,
    refetch: query.refetch,
    isFetching: query.isFetching,
  };
}

/** The wallet screens render inside the gate, so a customer is always there. */
export function useSignedInCustomer(): CustomerMe {
  const { me } = useCustomerSession();
  if (!me) throw new Error("useSignedInCustomer used outside the wallet gate");
  return me;
}

function useStoreSession() {
  const queryClient = useQueryClient();
  return (me: CustomerMe) =>
    queryClient.setQueryData(queryKeys.customer.session, me);
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: ({
      phone,
      locale,
    }: {
      phone: string;
      locale: CustomerLocale;
    }) => requestOtp(phone, locale),
  });
}

export function useVerifyOtp() {
  const store = useStoreSession();
  return useMutation({
    mutationFn: (input: {
      challengeId: string;
      code: string;
      locale: CustomerLocale;
    }) => verifyOtp(input.challengeId, input.code, input.locale),
    onSuccess: store,
  });
}

export function useActivate() {
  const store = useStoreSession();
  return useMutation({ mutationFn: activateWallet, onSuccess: store });
}

export function usePinLogin() {
  const store = useStoreSession();
  return useMutation({
    mutationFn: ({ phone, pin }: { phone: string; pin: string }) =>
      pinLogin(phone, pin),
    onSuccess: store,
  });
}

export function useCustomerLogout() {
  return useMutation({
    mutationFn: customerLogout,
    onSettled: endCustomerSessionLocally,
  });
}

export function useUpdateCustomer() {
  const store = useStoreSession();
  return useMutation({ mutationFn: updateCustomer, onSuccess: store });
}

export function useChangePin() {
  return useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      changePin(current, next),
  });
}

/**
 * The payment QR. Tokens are single-use and short-lived, so we fetch a new one on
 * the server's `refresh_in` schedule and whenever the screen comes back into view.
 */
export function useQrToken(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.customer.qr,
    queryFn: getQrToken,
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => (query.state.data?.refresh_in ?? 60) * 1000,
  });
}
