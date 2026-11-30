import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import axios from "axios";
import { withRefreshLock } from "@/lib/auth/refresh-lock";
import { tokenStore } from "@/lib/auth/token-store";
import { endpoints, NO_REFRESH_ENDPOINTS } from "./endpoints";
import { queryClient } from "./query-client";
import { queryKeys } from "./queryKeys";
import type { ApiErrorBody, TokenResponse } from "./types";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true, // send the httpOnly refresh cookie to /auth/*
  timeout: 20_000,
  headers: {
    "Content-Type": "application/json",
    // Tells the server to keep the refresh token in an httpOnly cookie.
    "X-Client-Type": "web",
  },
});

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

apiClient.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not set.");
  }
  const token = tokenStore.get();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let refreshInFlight: Promise<TokenResponse> | null = null;

/** One refresh at a time, per tab (in-flight promise) and across tabs (Web Lock). */
export function refreshSession(): Promise<TokenResponse> {
  refreshInFlight ??= withRefreshLock(async () => {
    const response = await apiClient.post<TokenResponse>(
      endpoints.auth.refresh,
    );
    tokenStore.set(response.data.access_token);
    return response.data;
  }).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

/** Forget everything about the signed-in employee; the session gate redirects. */
export function endSessionLocally(): void {
  tokenStore.clear();
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== "auth",
  });
  queryClient.setQueryData(queryKeys.auth.session, null);
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const isAuthCall = NO_REFRESH_ENDPOINTS.includes(original?.url ?? "");

    if (status === 401 && original && !isAuthCall) {
      if (!original._retried && code && REFRESHABLE_CODES.has(code)) {
        original._retried = true;
        const sent = original.headers.get("Authorization");
        const current = tokenStore.get();
        // Another request already refreshed while this one was in the air.
        if (current && sent !== `Bearer ${current}`) return apiClient(original);
        try {
          await refreshSession();
          return apiClient(original);
        } catch (refreshError) {
          endSessionLocally();
          return Promise.reject(toApiClientError(refreshError));
        }
      }
      endSessionLocally();
    }
    return Promise.reject(toApiClientError(error));
  },
);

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
