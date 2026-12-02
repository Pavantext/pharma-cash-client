const id = (value: string) => encodeURIComponent(value);

export const endpoints = {
  auth: {
    login: "/auth/login",
    google: "/auth/google",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    logoutAll: "/auth/logout-all",
    me: "/auth/me",
    selectBranch: "/auth/select-branch",
    changePassword: "/auth/change-password",
  },
  users: {
    list: "/users",
    byId: (userId: string) => `/users/${id(userId)}`,
    resetPassword: (userId: string) => `/users/${id(userId)}/reset-password`,
    revokeSessions: (userId: string) => `/users/${id(userId)}/revoke-sessions`,
  },
  branches: {
    list: "/branches",
    byId: (branchId: string) => `/branches/${id(branchId)}`,
  },
  money: {
    myWallet: "/wallet/me",
    program: "/program",
    staffWallets: "/staff-wallets",
    issue: (userId: string) => `/staff-wallets/${id(userId)}/issue`,
    recall: (userId: string) => `/staff-wallets/${id(userId)}/recall`,
    ledger: "/ledger",
    reportSummary: "/reports/summary",
  },
  counter: {
    lookup: "/customers/lookup",
    activationCode: "/customers/activation-code",
    give: "/credits",
    cancelGive: (creditId: string) => `/credits/${id(creditId)}/cancel`,
    qrLookup: "/redemptions/qr/lookup",
    qrRedeem: "/redemptions/qr",
    phoneStart: "/redemptions/phone/start",
    phoneConfirm: "/redemptions/phone/confirm",
    reverse: (redemptionId: string) =>
      `/redemptions/${id(redemptionId)}/reverse`,
  },
  customerAuth: {
    config: "/customer-auth/config",
    otpRequest: "/customer-auth/otp/request",
    otpVerify: "/customer-auth/otp/verify",
    activate: "/customer-auth/activate",
    pinLogin: "/customer-auth/pin-login",
    refresh: "/customer-auth/refresh",
    logout: "/customer-auth/logout",
  },
  customer: {
    me: "/customer/me",
    qrToken: "/customer/qr-token",
    pin: "/customer/pin",
  },
} as const;

/** Staff auth calls that must never trigger the 401 → refresh → retry cycle. */
export const NO_REFRESH_ENDPOINTS: readonly string[] = [
  endpoints.auth.login,
  endpoints.auth.google,
  endpoints.auth.refresh,
  endpoints.auth.logout,
];

/** The same for the customer session. */
export const CUSTOMER_NO_REFRESH_ENDPOINTS: readonly string[] = [
  endpoints.customerAuth.config,
  endpoints.customerAuth.otpRequest,
  endpoints.customerAuth.otpVerify,
  endpoints.customerAuth.activate,
  endpoints.customerAuth.pinLogin,
  endpoints.customerAuth.refresh,
  endpoints.customerAuth.logout,
];
