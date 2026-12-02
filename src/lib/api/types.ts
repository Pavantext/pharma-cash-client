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

// --- PharmaCash rupees (amounts are integer paise: ₹1 = 100) ---------------------------

export type LedgerKind =
  | "issue"
  | "recall"
  | "give"
  | "give_cancel"
  | "redeem"
  | "redeem_reverse";

export type RedemptionMethod = "qr" | "phone_otp" | "phone_pin";
export type ConfirmChannel = "whatsapp" | "pin";
export type CustomerAuthChannel = "whatsapp" | "activation_code";

export type PersonRef = { id: string; full_name: string; role: UserRole };

export type CustomerRef = {
  id: string;
  full_name: string | null;
  phone_masked: string;
};

/** What staff see about a customer at the counter. */
export type CustomerSummary = {
  id: string;
  full_name: string | null;
  /** Only when looked up by number (not when scanned from a QR). */
  phone: string | null;
  phone_masked: string;
  activated: boolean;
  has_pin: boolean;
  available_paise: number;
  pending_paise: number;
  next_available_at: string | null;
  expiring_soon_paise: number;
  expiring_soon_at: string | null;
};

export type CustomerLookupOut = {
  customer: CustomerSummary | null;
  activation_enabled: boolean;
};

export type CreditOut = {
  id: string;
  amount_paise: number;
  remaining_paise: number;
  created_at: string;
  available_at: string;
  expires_at: string;
  cancelled_at: string | null;
  branch: BranchSummary;
  given_by: PersonRef;
};

export type GivePayload = {
  phone: string;
  amount_paise: number;
  request_id: string;
  customer_name?: string;
  note?: string;
};

export type GiveOut = {
  credit: CreditOut;
  customer: CustomerSummary;
  staff_balance_paise: number;
};

export type CancelGiveOut = { credit: CreditOut; staff_balance_paise: number };

export type ActivationCodeOut = {
  code: string;
  expires_at: string;
  customer: CustomerSummary;
};

export type QrLookupOut = { customer: CustomerSummary; qr_expires_at: string };

export type QrRedeemPayload = {
  qr_token: string;
  amount_paise: number;
  request_id: string;
};

export type PhoneRedeemStartPayload = {
  phone: string;
  amount_paise: number;
  channel?: ConfirmChannel;
};

export type PhoneRedeemStartOut = {
  challenge_id: string;
  channel: ConfirmChannel;
  expires_in: number;
  customer: CustomerSummary;
};

export type PhoneRedeemConfirmPayload = {
  challenge_id: string;
  code?: string;
  pin?: string;
  request_id: string;
};

export type RedemptionOut = {
  id: string;
  amount_paise: number;
  method: RedemptionMethod;
  created_at: string;
  branch: BranchSummary;
  staff: PersonRef;
  customer: CustomerSummary;
  reversed_at: string | null;
};

export type WalletMovePayload = {
  amount_paise: number;
  request_id: string;
  note?: string;
};

export type StaffWalletOut = {
  user: PersonRef;
  phone: string;
  is_active: boolean;
  branches: BranchSummary[];
  balance_paise: number;
};

export type LedgerEntryOut = {
  id: string;
  kind: LedgerKind;
  amount_paise: number;
  created_at: string;
  actor: PersonRef;
  staff: PersonRef | null;
  staff_balance_after: number | null;
  customer: CustomerRef | null;
  branch: BranchSummary | null;
  lot_id: string | null;
  redemption_id: string | null;
  note: string | null;
  cancellable: boolean;
  /** Payments only: already refunded by an admin. */
  refunded: boolean;
};

export type LedgerPage = {
  entries: LedgerEntryOut[];
  next_before: string | null;
};

export type LedgerFilters = {
  kind?: LedgerKind;
  staff_user_id?: string;
  branch_id?: string;
};

export type MoveOut = { wallet: StaffWalletOut; entry: LedgerEntryOut };

export type MyWalletOut = {
  balance_paise: number;
  max_give_paise: number | null;
  hold_hours: number;
  expiry_days: number;
  recent: LedgerEntryOut[];
};

export type ProgramOut = {
  max_give_paise: number | null;
  hold_hours: number;
  expiry_days: number;
  customer_auth_channels: CustomerAuthChannel[];
  whatsapp_enabled: boolean;
};

export type BranchTotals = {
  branch: BranchSummary;
  given_paise: number;
  redeemed_paise: number;
};

export type ReportSummaryOut = {
  since: string;
  until: string;
  issued_paise: number;
  recalled_paise: number;
  given_paise: number;
  redeemed_paise: number;
  expired_paise: number;
  staff_float_paise: number;
  customer_available_paise: number;
  customer_pending_paise: number;
  customers_total: number;
  customers_new: number;
  by_branch: BranchTotals[];
};

// --- Customer app ----------------------------------------------------------------------

export type CustomerLocale = "en" | "kn" | "te";

export type CustomerAuthConfig = {
  channels: CustomerAuthChannel[];
  otp_length: number;
  pin_length: number;
};

export type OtpRequestOut = {
  challenge_id: string;
  expires_in: number;
  resend_in: number;
};

export type CustomerProfile = {
  id: string;
  phone: string;
  full_name: string | null;
  locale: string;
  has_pin: boolean;
  activated_at: string | null;
};

export type CustomerLot = {
  id: string;
  amount_paise: number;
  remaining_paise: number;
  status: "pending" | "available";
  available_at: string;
  expires_at: string;
  branch_name: string;
};

export type CustomerActivity = {
  id: string;
  kind: "received" | "spent" | "cancelled" | "refunded";
  amount_paise: number;
  at: string;
  branch_name: string;
};

export type CustomerWallet = {
  available_paise: number;
  pending_paise: number;
  next_available_at: string | null;
  expiring_soon_paise: number;
  expiring_soon_at: string | null;
  lots: CustomerLot[];
  activity: CustomerActivity[];
};

export type CustomerMe = { customer: CustomerProfile; wallet: CustomerWallet };

export type CustomerTokenResponse = CustomerMe & {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  refresh_token: string | null;
  refresh_token_expires_in: number | null;
};

export type QrTokenOut = {
  qr_token: string;
  expires_at: string;
  refresh_in: number;
};
