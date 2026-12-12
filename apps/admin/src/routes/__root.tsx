import type { AppRouter } from "@stack2027/api/routers/app";
import {
  RouteError01,
  RouteNotFound01,
} from "@stack2027/ui/components/blocks/route-state-01";
import { RootDocument } from "@stack2027/ui/components/layouts/root-document";
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import { Button, buttonVariants } from "@stack2027/ui/components/ui/button";
import { createSiteHead } from "@stack2027/ui/lib/create-site-head";
import type { QueryClient } from "@tanstack/react-query";
import type { ErrorComponentProps } from "@tanstack/react-router";
import {
  createRootRouteWithContext,
  Link,
  Outlet,
} from "@tanstack/react-router";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { House, LayoutDashboard } from "lucide-react";
import { Toaster } from "sonner";
import { siteConfig } from "@/config/site";
import appCss from "@/styles/globals.css?url";

interface RouterAppContext {
  queryClient: QueryClient;
  trpc: TRPCOptionsProxy<AppRouter>;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: () => createSiteHead(siteConfig.metadata, { appCss }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: RootNotFoundComponent,
});

function RootNotFoundComponent() {
  return (
    <RouteNotFound01
      actions={
        <Link
          className={buttonVariants({ variant: "outline" })}
          to="/dashboard"
        >
          <LayoutDashboard aria-hidden="true" data-icon="inline-start" />
          Ir para o dashboard
        </Link>
      }
    />
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <RouteError01
      actions={
        <Button render={<Link to="/" />} variant="outline">
          <House aria-hidden="true" data-icon="inline-start" />
          Voltar ao início
        </Button>
      }
      error={error}
      onReset={reset}
      showErrorDetails={import.meta.env.DEV}
    />
  );
}

function RootComponent() {
  return (
    <RootDocument language={siteConfig.locale}>
      <ThemeProvider>
        <Outlet />
        <Toaster richColors />
      </ThemeProvider>
    </RootDocument>
  );
}
