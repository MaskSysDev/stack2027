import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import { Button } from "@stack2027/ui/components/ui/button";
import {
  createRootRoute,
  type ErrorComponentProps,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { AlertTriangle, House, LayoutDashboard, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import appCss from "@/styles/globals.css?url";

export const Route = createRootRoute({
  head: () => {
    const { metadata } = siteConfig;
    const ogLocale = metadata.locale.replace("-", "_");

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: metadata.title },
        { name: "description", content: metadata.description },
        { name: "robots", content: metadata.robots },
        { property: "og:type", content: metadata.type },
        { property: "og:site_name", content: metadata.siteName },
        { property: "og:locale", content: ogLocale },
        { property: "og:title", content: metadata.title },
        { property: "og:description", content: metadata.description },
        { property: "og:image", content: "/banner.png" },
        { property: "og:image:alt", content: metadata.siteName },
        { property: "og:image:height", content: "630" },
        { property: "og:image:width", content: "1200" },
        { name: "twitter:card", content: metadata.card },
        { name: "twitter:title", content: metadata.title },
        { name: "twitter:description", content: metadata.description },
        { name: "twitter:image", content: "/banner.png" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        {
          href: "/assets/images/icon/icon-192x192.png",
          rel: "icon",
          sizes: "192x192",
          type: "image/png",
        },
        {
          href: "/assets/images/icon/icon-180x180.png",
          rel: "apple-touch-icon",
        },
      ],
    };
  },
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: RootNotFoundComponent,
});

function RootNotFoundComponent() {
  return (
    <PagePlaceholder
      actions={
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button render={<Link to="/" />}>
            <House aria-hidden="true" data-icon="inline-start" />
            Ir para o início
          </Button>
          <Button render={<Link to="/dashboard" />} variant="outline">
            <LayoutDashboard aria-hidden="true" data-icon="inline-start" />
            Ir para o dashboard
          </Button>
        </div>
      }
      className="min-h-svh bg-background"
      code="404"
      description="A página que você tentou acessar não existe ou foi movida."
      title="Página não encontrada"
    />
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <PagePlaceholder
      actions={
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button onClick={reset} type="button">
            <RotateCcw aria-hidden="true" data-icon="inline-start" />
            Tentar novamente
          </Button>
          <Button render={<Link to="/" />} variant="outline">
            <House aria-hidden="true" data-icon="inline-start" />
            Voltar ao início
          </Button>
        </div>
      }
      badge="Erro inesperado"
      className="min-h-svh bg-background"
      description={
        import.meta.env.DEV && error instanceof Error
          ? error.message
          : "Ocorreu um erro ao carregar esta página. Tente novamente."
      }
      icon={AlertTriangle}
      title="Algo deu errado"
    />
  );
}

function RootComponent() {
  return (
    <RootDocument>
      <ThemeProvider>
        <Outlet />
      </ThemeProvider>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={siteConfig.locale} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
