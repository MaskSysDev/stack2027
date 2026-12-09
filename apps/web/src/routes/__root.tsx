import {
  RouteError01,
  RouteNotFound01,
} from "@stack2027/ui/components/blocks/route-state-01";
import { RootDocument } from "@stack2027/ui/components/layouts/root-document";
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import { createSiteHead } from "@stack2027/ui/lib/create-site-head";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";
import appCss from "@/styles/globals.css?url";

export const Route = createRootRoute({
  head: () => createSiteHead(siteConfig.metadata, { appCss }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: RootNotFoundComponent,
});

function RootNotFoundComponent() {
  return <RouteNotFound01 />;
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <RouteError01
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
      </ThemeProvider>
    </RootDocument>
  );
}
