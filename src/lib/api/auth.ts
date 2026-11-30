import { tokenStore } from "@/lib/auth/token-store";
import { ApiClientError, refreshSession } from "./client";
import { endpoints } from "./endpoints";
import { get, post, postVoid } from "./helpers";
import type {
  ChangePasswordPayload,
  GoogleLoginPayload,
  LoginPayload,
  SessionContext,
  TokenResponse,
} from "./types";

export function toSessionContext(tokens: TokenResponse): SessionContext {
  return {
    user: tokens.user,
    branches: tokens.branches,
    active_branch: tokens.active_branch,
  };
}

async function signIn(url: string, payload: unknown): Promise<SessionContext> {
  const tokens = await post<TokenResponse>(url, payload);
  tokenStore.set(tokens.access_token);
  return toSessionContext(tokens);
}

export function login(payload: LoginPayload): Promise<SessionContext> {
  return signIn(endpoints.auth.login, payload);
}

export function loginWithGoogle(
  payload: GoogleLoginPayload,
): Promise<SessionContext> {
  return signIn(endpoints.auth.google, payload);
}

/**
 * Who is signed in. After a reload there is no access token in memory, so we
 * swap the refresh cookie for one. `null` means nobody is signed in.
 */
export async function loadSession(): Promise<SessionContext | null> {
  if (tokenStore.get()) return get<SessionContext>(endpoints.auth.me);
  try {
    return toSessionContext(await refreshSession());
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 401)
      return null;
    throw error;
  }
}

export function selectBranch(branchId: string): Promise<SessionContext> {
  return post<SessionContext>(endpoints.auth.selectBranch, {
    branch_id: branchId,
  });
}

export function changePassword(payload: ChangePasswordPayload): Promise<void> {
  return postVoid(endpoints.auth.changePassword, payload);
}

export async function logout(): Promise<void> {
  try {
    await postVoid(endpoints.auth.logout);
  } finally {
    tokenStore.clear();
  }
}

export async function logoutEverywhere(): Promise<void> {
  try {
    await postVoid(endpoints.auth.logoutAll);
  } finally {
    tokenStore.clear();
  }
}
