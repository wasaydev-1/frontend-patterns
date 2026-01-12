'use client';

// State Management Pattern: React Query Provider
// Handles server state (API data) with caching, refetching, and mutations
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  // Create a client instance per app lifecycle
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Stale time: how long data is considered fresh
            staleTime: 1000 * 60 * 5, // 5 minutes
            // Cache time: how long unused data stays in cache
            gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
            // Retry failed requests (but not when offline)
            retry: (failureCount, error) => {
              // Don't retry if we're offline
              if (!navigator.onLine) return false;
              return failureCount < 1;
            },
            // Refetch on window focus (only when online)
            refetchOnWindowFocus: false,
            // Allow queries to work offline using cached data
            networkMode: 'offlineFirst', // Try cache first, then network
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
