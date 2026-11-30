import { endpoints } from "./endpoints";
import { get, patch, post, postVoid } from "./helpers";
import type {
  AdminUser,
  CreateUserPayload,
  UpdateUserPayload,
  UserFilters,
} from "./types";

export function listUsers(filters: UserFilters): Promise<AdminUser[]> {
  return get<AdminUser[]>(endpoints.users.list, filters);
}

export function getUser(id: string): Promise<AdminUser> {
  return get<AdminUser>(endpoints.users.byId(id));
}

export function createUser(payload: CreateUserPayload): Promise<AdminUser> {
  return post<AdminUser>(endpoints.users.list, payload);
}

export function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<AdminUser> {
  return patch<AdminUser>(endpoints.users.byId(id), payload);
}

export function resetUserPassword(
  id: string,
  newPassword: string,
): Promise<void> {
  return postVoid(endpoints.users.resetPassword(id), {
    new_password: newPassword,
  });
}

export function revokeUserSessions(id: string): Promise<void> {
  return postVoid(endpoints.users.revokeSessions(id));
}
