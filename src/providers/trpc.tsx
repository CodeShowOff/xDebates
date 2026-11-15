import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import superjson from "superjson";
import type { AppRouter } from "../../api/routes/router";
import type { ReactNode } from "react";

export const trpc = createTRPCReact<AppRouter>();
export const PUBLIC_QUERY_STALE_TIME = 30_000;

const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        let csrfToken = "";
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
          const [name, value] = cookie.split('=').map(c => c.trim());
          if (name === 'csrf_token') {
            csrfToken = value;
            break;
          }
        }
        
        const headers = new Headers(init?.headers);
        if (csrfToken) {
          headers.set("X-CSRF-Token", csrfToken);
        }

        return globalThis.fetch(input, {
          ...(init ?? {}),
          headers,
          credentials: "include",
        });
      },
    }),
  ],
});

export function TRPCProvider({ children }: { children: ReactNode }) {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
