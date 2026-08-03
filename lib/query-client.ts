import { QueryClient } from "@tanstack/react-query";

/**
 * Global TanStack Query Client configuration
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 30, // 30 minutes
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

// Singleton instance for use outside of React context (e.g. auth service logout)
let clientInstance: QueryClient | null = null;

export function getQueryClient(): QueryClient {
  if (!clientInstance) {
    clientInstance = createQueryClient();
  }
  return clientInstance;
}

export function setQueryClient(client: QueryClient): void {
  clientInstance = client;
}
