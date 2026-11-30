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
});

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
