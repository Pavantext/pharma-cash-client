import { CUSTOMER_REFRESH_LOCK } from "@/lib/auth/refresh-lock";
import { customerTokenStore } from "@/lib/auth/token-store";
import { ApiClientError, createSessionClient } from "./client";
import { CUSTOMER_NO_REFRESH_ENDPOINTS, endpoints } from "./endpoints";
import { httpHelpers } from "./helpers";
import { queryClient } from "./query-client";
import { queryKeys } from "./queryKeys";
import type {
  CustomerAuthConfig,
  CustomerLocale,
  CustomerMe,
  CustomerTokenResponse,
  OtpRequestOut,
  QrTokenOut,
} from "./types";

// The customer wallet has its own session: separate token, refresh cookie, Web Lock
// and cache, so a customer and an employee on the same device never mix.

const customerClient = createSessionClient<CustomerTokenResponse>({
  tokens: customerTokenStore,
  refreshPath: endpoints.customerAuth.refresh,
  lockName: CUSTOMER_REFRESH_LOCK,
  noRefreshPaths: CUSTOMER_NO_REFRESH_ENDPOINTS,
  onSessionEnded: () => endCustomerSessionLocally(),
});

const http = httpHelpers(customerClient.http);

/** Forget the signed-in customer; the wallet gate sends them to sign in. */
export function endCustomerSessionLocally(): void {
  customerTokenStore.clear();
  queryClient.removeQueries({
    predicate: (query) =>
      query.queryKey[0] === "customer" &&
      query.queryKey[1] !== "session" &&
      query.queryKey[1] !== "config",
  });
  queryClient.setQueryData(queryKeys.customer.session, null);
}

export function toCustomerMe(tokens: CustomerTokenResponse): CustomerMe {
  return { customer: tokens.customer, wallet: tokens.wallet };
}

async function signIn(url: string, payload: unknown): Promise<CustomerMe> {
  const tokens = await http.post<CustomerTokenResponse>(url, payload);
  customerTokenStore.set(tokens.access_token);
  return toCustomerMe(tokens);
}

export function getCustomerAuthConfig(): Promise<CustomerAuthConfig> {
  return http.get<CustomerAuthConfig>(endpoints.customerAuth.config);
}

export function requestOtp(
  phone: string,
  locale: CustomerLocale,
): Promise<OtpRequestOut> {
  return http.post<OtpRequestOut>(endpoints.customerAuth.otpRequest, {
    phone,
    locale,
  });
}

export function verifyOtp(
  challengeId: string,
  code: string,
  locale: CustomerLocale,
): Promise<CustomerMe> {
  return signIn(endpoints.customerAuth.otpVerify, {
    challenge_id: challengeId,
    code,
    locale,
  });
}

export function activateWallet(payload: {
  phone: string;
  code: string;
  pin: string;
  locale: CustomerLocale;
}): Promise<CustomerMe> {
  return signIn(endpoints.customerAuth.activate, payload);
}

export function pinLogin(phone: string, pin: string): Promise<CustomerMe> {
  return signIn(endpoints.customerAuth.pinLogin, { phone, pin });
}

/**
 * Who is signed in. After a reload there is no access token in memory, so we swap
 * the refresh cookie for one. `null` means nobody is signed in.
 */
export async function loadCustomerSession(): Promise<CustomerMe | null> {
  if (customerTokenStore.get())
    return http.get<CustomerMe>(endpoints.customer.me);
  try {
    return toCustomerMe(await customerClient.refresh());
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 401)
      return null;
    throw error;
  }
}

export function getCustomerMe(): Promise<CustomerMe> {
  return http.get<CustomerMe>(endpoints.customer.me);
}

export function updateCustomer(payload: {
  full_name?: string;
  locale?: CustomerLocale;
}): Promise<CustomerMe> {
  return http.patch<CustomerMe>(endpoints.customer.me, payload);
}

export function getQrToken(): Promise<QrTokenOut> {
  return http.get<QrTokenOut>(endpoints.customer.qrToken);
}

export function changePin(currentPin: string, newPin: string): Promise<void> {
  return http.postVoid(endpoints.customer.pin, {
    current_pin: currentPin,
    new_pin: newPin,
  });
}

export async function customerLogout(): Promise<void> {
  try {
    await http.postVoid(endpoints.customerAuth.logout);
  } finally {
    customerTokenStore.clear();
  }
}
