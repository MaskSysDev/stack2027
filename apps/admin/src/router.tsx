import type { AppRouter } from "@stack2027/api/routers/app";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { lazy, Suspense } from "react";
import { toast } from "sonner";

import { TRPCProvider } from "./lib/trpc";
import { routeTree } from "./routeTree.gen";

const ReactQueryDevtools = lazy(() =>
  import("@tanstack/react-query-devtools").then((module) => ({
    default: module.ReactQueryDevtools,
  }))
);

const getTrpcLinkOptions = createIsomorphicFn()
  .server(() => {
    const request = getRequest();

    return {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      url: new URL("/api/trpc", request.url).toString(),
    };
  })
  .client(() => ({ url: "/api/trpc" }));

export function getRouter() {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        toast.error(error.message, {
          action: {
            label: "Tentar novamente",
            onClick: () => query.invalidate(),
          },
        });
      },
    }),
    defaultOptions: { queries: { staleTime: 60 * 1000 } },
  });

  const trpcClient = createTRPCClient<AppRouter>({
    links: [httpBatchLink(getTrpcLinkOptions())],
  });

  const trpc = createTRPCOptionsProxy({
    client: trpcClient,
    queryClient,
  });

  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    context: { trpc, queryClient },
    // biome-ignore lint/correctness/noComponentHookFactories: a per-router Wrap isolates Query/tRPC providers and matches each SSR request.
    Wrap: ({ children }) => (
      <TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
        {children}
        {import.meta.env.DEV ? (
          <Suspense fallback={null}>
            <ReactQueryDevtools buttonPosition="bottom-right" />
          </Suspense>
        ) : null}
      </TRPCProvider>
    ),
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
