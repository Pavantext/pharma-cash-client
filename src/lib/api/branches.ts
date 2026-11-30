import { endpoints } from "./endpoints";
import { get, patch, post } from "./helpers";
import type {
  Branch,
  BranchFilters,
  CreateBranchPayload,
  UpdateBranchPayload,
} from "./types";

export function listBranches(filters: BranchFilters): Promise<Branch[]> {
  return get<Branch[]>(endpoints.branches.list, filters);
}

export function createBranch(payload: CreateBranchPayload): Promise<Branch> {
  return post<Branch>(endpoints.branches.list, payload);
}

export function updateBranch(
  id: string,
  payload: UpdateBranchPayload,
): Promise<Branch> {
  return patch<Branch>(endpoints.branches.byId(id), payload);
}
