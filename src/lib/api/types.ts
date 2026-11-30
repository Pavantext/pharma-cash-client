// DTOs matching pharma-cash-server (/api/v1).

export type UserRole = "admin" | "staff";

export type BranchSummary = {
  id: string;
  code: string;
  name: string;
  area: string;
};

export type Branch = BranchSummary & {
  address: string | null;
  phone: string | null;
  is_main: boolean;
  is_active: boolean;
};

export type User = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  role: UserRole;
  is_active: boolean;
  must_change_password: boolean;
  has_password: boolean;
  google_linked: boolean;
  branches: BranchSummary[];
  last_login_at: string | null;
  created_at: string;
};

export type AdminUser = User & {
  failed_login_attempts: number;
  locked_until: string | null;
};

export type SessionContext = {
  user: User;
  branches: Branch[];
  active_branch: Branch | null;
};

export type TokenResponse = SessionContext & {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  refresh_token: string | null;
  refresh_token_expires_in: number | null;
};

export type LoginPayload = {
  phone: string;
  password: string;
  branch_id?: string;
};

export type GoogleLoginPayload = {
  id_token: string;
  branch_id?: string;
};

export type ChangePasswordPayload = {
  current_password: string;
  new_password: string;
};

export type UserFilters = {
  branch_id?: string;
  role?: UserRole;
};

export type CreateUserPayload = {
  full_name: string;
  phone: string;
  email?: string | null;
  role: UserRole;
  password: string;
  branch_ids: string[];
};

export type UpdateUserPayload = Partial<{
  full_name: string;
  email: string | null;
  role: UserRole;
  is_active: boolean;
  branch_ids: string[];
}>;

export type BranchFilters = {
  include_inactive?: boolean;
};

export type CreateBranchPayload = {
  code: string;
  name: string;
  area: string;
  address?: string | null;
  phone?: string | null;
  is_main?: boolean;
};

export type UpdateBranchPayload = Partial<{
  name: string;
  area: string;
  address: string | null;
  phone: string | null;
  is_main: boolean;
  is_active: boolean;
}>;

export type ApiErrorBody = {
  detail?: string | { msg: string; loc: (string | number)[] }[];
  code?: string;
};
