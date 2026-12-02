"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelGive,
  confirmPhonePayment,
  createActivationCode,
  giveCredit,
  lookupCustomer,
  lookupQr,
  redeemByQr,
  reversePayment,
  startPhonePayment,
} from "@/lib/api/counter";
import { queryKeys } from "@/lib/api/queryKeys";
import type {
  GivePayload,
  MyWalletOut,
  PhoneRedeemConfirmPayload,
  PhoneRedeemStartPayload,
  QrRedeemPayload,
} from "@/lib/api/types";

/** After any money movement: refresh balances, reports and the ledger. */
function useRefreshMoney() {
  const queryClient = useQueryClient();
  return (staffBalancePaise?: number) => {
    if (staffBalancePaise !== undefined) {
      queryClient.setQueryData<MyWalletOut>(queryKeys.money.myWallet, (w) =>
        w ? { ...w, balance_paise: staffBalancePaise } : w,
      );
    }
    void queryClient.invalidateQueries({ queryKey: queryKeys.money.all });
  };
}

export function useCustomerLookup() {
  return useMutation({ mutationFn: (phone: string) => lookupCustomer(phone) });
}

export function useGive() {
  const refresh = useRefreshMoney();
  return useMutation({
    mutationFn: (payload: GivePayload) => giveCredit(payload),
    onSuccess: (out) => refresh(out.staff_balance_paise),
  });
}

export function useCancelGive() {
  const refresh = useRefreshMoney();
  return useMutation({
    mutationFn: (creditId: string) => cancelGive(creditId),
    onSuccess: (out) => refresh(out.staff_balance_paise),
  });
}

export function useActivationCode() {
  return useMutation({
    mutationFn: ({ phone, name }: { phone: string; name?: string }) =>
      createActivationCode(phone, name),
  });
}

export function useQrLookup() {
  return useMutation({ mutationFn: (qrToken: string) => lookupQr(qrToken) });
}

export function useQrRedeem() {
  const refresh = useRefreshMoney();
  return useMutation({
    mutationFn: (payload: QrRedeemPayload) => redeemByQr(payload),
    onSuccess: () => refresh(),
  });
}

export function usePhoneStart() {
  return useMutation({
    mutationFn: (payload: PhoneRedeemStartPayload) =>
      startPhonePayment(payload),
  });
}

export function usePhoneConfirm() {
  const refresh = useRefreshMoney();
  return useMutation({
    mutationFn: (payload: PhoneRedeemConfirmPayload) =>
      confirmPhonePayment(payload),
    onSuccess: () => refresh(),
  });
}

export function useReversePayment() {
  const refresh = useRefreshMoney();
  return useMutation({
    mutationFn: ({
      redemptionId,
      reason,
    }: {
      redemptionId: string;
      reason: string;
    }) => reversePayment(redemptionId, reason),
    onSuccess: () => refresh(),
  });
}
