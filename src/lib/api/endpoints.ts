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
    byId: (id: string) => `/users/${encodeURIComponent(id)}`,
    resetPassword: (id: string) =>
      `/users/${encodeURIComponent(id)}/reset-password`,
    revokeSessions: (id: string) =>
      `/users/${encodeURIComponent(id)}/revoke-sessions`,
  },
  branches: {
    list: "/branches",
    byId: (id: string) => `/branches/${encodeURIComponent(id)}`,
  },
} as const;

/** Auth calls that must never trigger the 401 → refresh → retry cycle. */
export const NO_REFRESH_ENDPOINTS: readonly string[] = [
  endpoints.auth.login,
  endpoints.auth.google,
  endpoints.auth.refresh,
  endpoints.auth.logout,
];
