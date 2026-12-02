import type { AxiosInstance } from "axios";
import { apiClient } from "./client";

// The PharmaCash API returns plain JSON bodies (no envelope), so these just unwrap.

export function httpHelpers(client: AxiosInstance) {
  return {
    async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
      const response = await client.get<T>(url, { params });
      return response.data;
    },
    async post<T>(url: string, data?: unknown): Promise<T> {
      const response = await client.post<T>(url, data);
      return response.data;
    },
    async patch<T>(url: string, data?: unknown): Promise<T> {
      const response = await client.patch<T>(url, data);
      return response.data;
    },
    async postVoid(url: string, data?: unknown): Promise<void> {
      await client.post(url, data);
    },
  };
}

/** Requests as the signed-in employee. */
export const { get, post, patch, postVoid } = httpHelpers(apiClient);
