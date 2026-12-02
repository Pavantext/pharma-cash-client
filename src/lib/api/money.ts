import { endpoints } from "./endpoints";
import { get, patch, post } from "./helpers";
import type {
  LedgerFilters,
  LedgerPage,
  MoveOut,
  MyWalletOut,
  ProgramOut,
  ReportSummaryOut,
  StaffWalletOut,
  WalletMovePayload,
} from "./types";

export function getMyWallet(): Promise<MyWalletOut> {
  return get<MyWalletOut>(endpoints.money.myWallet);
}

export function getProgram(): Promise<ProgramOut> {
  return get<ProgramOut>(endpoints.money.program);
}

export function updateProgram(
  maxGivePaise: number | null,
): Promise<ProgramOut> {
  return patch<ProgramOut>(endpoints.money.program, {
    max_give_paise: maxGivePaise,
  });
}

export function listStaffWallets(): Promise<StaffWalletOut[]> {
  return get<StaffWalletOut[]>(endpoints.money.staffWallets);
}

export function issueToStaff(
  userId: string,
  payload: WalletMovePayload,
): Promise<MoveOut> {
  return post<MoveOut>(endpoints.money.issue(userId), payload);
}

export function recallFromStaff(
  userId: string,
  payload: WalletMovePayload,
): Promise<MoveOut> {
  return post<MoveOut>(endpoints.money.recall(userId), payload);
}

export function listLedger(
  filters: LedgerFilters,
  before?: string | null,
  limit = 30,
): Promise<LedgerPage> {
  return get<LedgerPage>(endpoints.money.ledger, {
    ...filters,
    ...(before ? { before } : {}),
    limit,
  });
}

export function getReportSummary(days: number): Promise<ReportSummaryOut> {
  return get<ReportSummaryOut>(endpoints.money.reportSummary, { days });
}
