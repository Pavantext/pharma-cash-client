import { endpoints } from "./endpoints";
import { post } from "./helpers";
import type {
  ActivationCodeOut,
  CancelGiveOut,
  CustomerLookupOut,
  GiveOut,
  GivePayload,
  PhoneRedeemConfirmPayload,
  PhoneRedeemStartOut,
  PhoneRedeemStartPayload,
  QrLookupOut,
  QrRedeemPayload,
  RedemptionOut,
} from "./types";

export function lookupCustomer(phone: string): Promise<CustomerLookupOut> {
  return post<CustomerLookupOut>(endpoints.counter.lookup, { phone });
}

export function createActivationCode(
  phone: string,
  customerName?: string,
): Promise<ActivationCodeOut> {
  return post<ActivationCodeOut>(endpoints.counter.activationCode, {
    phone,
    ...(customerName ? { customer_name: customerName } : {}),
  });
}

export function giveCredit(payload: GivePayload): Promise<GiveOut> {
  return post<GiveOut>(endpoints.counter.give, payload);
}

export function cancelGive(creditId: string): Promise<CancelGiveOut> {
  return post<CancelGiveOut>(endpoints.counter.cancelGive(creditId));
}

export function lookupQr(qrToken: string): Promise<QrLookupOut> {
  return post<QrLookupOut>(endpoints.counter.qrLookup, { qr_token: qrToken });
}

export function redeemByQr(payload: QrRedeemPayload): Promise<RedemptionOut> {
  return post<RedemptionOut>(endpoints.counter.qrRedeem, payload);
}

export function startPhonePayment(
  payload: PhoneRedeemStartPayload,
): Promise<PhoneRedeemStartOut> {
  return post<PhoneRedeemStartOut>(endpoints.counter.phoneStart, payload);
}

export function confirmPhonePayment(
  payload: PhoneRedeemConfirmPayload,
): Promise<RedemptionOut> {
  return post<RedemptionOut>(endpoints.counter.phoneConfirm, payload);
}

export function reversePayment(
  redemptionId: string,
  reason: string,
): Promise<RedemptionOut> {
  return post<RedemptionOut>(endpoints.counter.reverse(redemptionId), {
    reason,
  });
}
