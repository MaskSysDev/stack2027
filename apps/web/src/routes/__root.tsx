import { WebShell } from "@stack2027/ui/components/layouts/web-shell";
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import appCss from "@/styles/globals.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: siteConfig.metadata.title },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <ThemeProvider>
        <WebShell
          footerProps={{
            links: siteConfig.footerLinks,
            siteName: siteConfig.siteName,
          }}
          navbarProps={{
            navLinks: siteConfig.navLinks,
            siteName: siteConfig.siteName,
          }}
        >
          <Outlet />
        </WebShell>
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
