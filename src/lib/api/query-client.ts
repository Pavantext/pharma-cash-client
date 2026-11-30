import { QueryClient } from "@tanstack/react-query";

// Shared singleton so the Axios interceptor can update the session cache directly.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60,
    },
    mutations: {
      retry: false,
    },
  },
});
