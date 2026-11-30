import { apiClient } from "./client";

// The PharmaCash API returns plain JSON bodies (no envelope), so these just unwrap.

export async function get<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const response = await apiClient.get<T>(url, { params });
  return response.data;
}

export async function post<T>(url: string, data?: unknown): Promise<T> {
  const response = await apiClient.post<T>(url, data);
  return response.data;
}

export async function patch<T>(url: string, data?: unknown): Promise<T> {
  const response = await apiClient.patch<T>(url, data);
  return response.data;
}

export async function postVoid(url: string, data?: unknown): Promise<void> {
  await apiClient.post(url, data);
}
