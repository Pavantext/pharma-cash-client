import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import axios from "axios";
import { STAFF_REFRESH_LOCK, withRefreshLock } from "@/lib/auth/refresh-lock";
import { type TokenStore, tokenStore } from "@/lib/auth/token-store";
import { endpoints, NO_REFRESH_ENDPOINTS } from "./endpoints";
import { queryClient } from "./query-client";
import { queryKeys } from "./queryKeys";
import type { ApiErrorBody, TokenResponse } from "./types";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string,
    public retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

// Access token problems the client can fix by refreshing. Anything else
// (session revoked, account disabled) means the session is really over.
const REFRESHABLE_CODES = new Set([
  "token_expired",
  "invalid_token",
  "not_authenticated",
]);

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

type SessionClientOptions = {
  tokens: TokenStore;
  refreshPath: string;
  /** Web Lock name: refreshes for this session never overlap, even across tabs. */
  lockName: string;
  /** Sign-in/refresh/logout calls that must never trigger refresh-and-retry. */
  noRefreshPaths: readonly string[];
  onSessionEnded: () => void;
};

export type SessionClient<T extends { access_token: string }> = {
  http: AxiosInstance;
  /** One refresh at a time, per tab (shared promise) and across tabs (Web Lock). */
  refresh: () => Promise<T>;
};

/**
 * An Axios instance bound to one kind of session (employee or customer): it attaches
 * the in-memory access token, and on an expired token refreshes once and retries.
 */
export function createSessionClient<T extends { access_token: string }>(
  options: SessionClientOptions,
): SessionClient<T> {
  const http = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true, // send the httpOnly refresh cookie to the auth endpoints
    timeout: 20_000,
    headers: {
      "Content-Type": "application/json",
      // Tells the server to keep the refresh token in an httpOnly cookie.
      "X-Client-Type": "web",
    },
  });

  http.interceptors.request.use((config) => {
    if (!apiBaseUrl) {
      throw new Error("NEXT_PUBLIC_API_URL is not set.");
    }
    const token = options.tokens.get();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
    return config;
  });

  let inFlight: Promise<T> | null = null;
  const refresh = (): Promise<T> => {
    inFlight ??= withRefreshLock(async () => {
      const response = await http.post<T>(options.refreshPath);
      options.tokens.set(response.data.access_token);
      return response.data;
    }, options.lockName).finally(() => {
      inFlight = null;
    });
    return inFlight;
  };

  http.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiErrorBody>) => {
      const original = error.config as RetriableConfig | undefined;
      const status = error.response?.status;
      const code = error.response?.data?.code;
      const isAuthCall = options.noRefreshPaths.includes(original?.url ?? "");

      if (status === 401 && original && !isAuthCall) {
        if (!original._retried && code && REFRESHABLE_CODES.has(code)) {
          original._retried = true;
          const sent = original.headers.get("Authorization");
          const current = options.tokens.get();
          // Another request already refreshed while this one was in the air.
          if (current && sent !== `Bearer ${current}`) return http(original);
          try {
            await refresh();
            return http(original);
          } catch (refreshError) {
            options.onSessionEnded();
            return Promise.reject(toApiClientError(refreshError));
          }
        }
        options.onSessionEnded();
      }
      return Promise.reject(toApiClientError(error));
    },
  );

  return { http, refresh };
}

// --- The employee session ------------------------------------------------------------------

const staffClient = createSessionClient<TokenResponse>({
  tokens: tokenStore,
  refreshPath: endpoints.auth.refresh,
  lockName: STAFF_REFRESH_LOCK,
  noRefreshPaths: NO_REFRESH_ENDPOINTS,
  onSessionEnded: () => endSessionLocally(),
});

export const apiClient = staffClient.http;
export const refreshSession = staffClient.refresh;

/** Forget everything about the signed-in employee; the session gate redirects. */
export function endSessionLocally(): void {
  tokenStore.clear();
  queryClient.removeQueries({
    predicate: (query) =>
      query.queryKey[0] !== "auth" && query.queryKey[0] !== "customer",
  });
  queryClient.setQueryData(queryKeys.auth.session, null);
}

export function toApiClientError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) return error;
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      const timedOut = error.code === "ECONNABORTED";
      return new ApiClientError(error.message, timedOut ? 408 : 0, "network");
    }
    const { status, data, headers } = error.response;
    const detail = data?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((issue) => issue.msg).join(", ")
          : error.message;
    const retryAfter = Number(headers["retry-after"]);
    return new ApiClientError(
      message,
      status,
      data?.code ?? (status === 422 ? "validation_error" : undefined),
      Number.isFinite(retryAfter) ? retryAfter : undefined,
    );
  }
  return new ApiClientError(
    error instanceof Error ? error.message : "Unknown error",
    -1,
  );
}
