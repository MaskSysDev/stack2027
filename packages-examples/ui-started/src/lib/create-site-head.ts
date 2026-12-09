export interface SiteHeadMetadata {
  card: string;
  description: string;
  locale: string;
  robots: string;
  siteName: string;
  title: string;
  type: string;
}

export interface CreateSiteHeadOptions {
  /** URL do CSS gerado pelo app (`?url`). */
  appCss: string;
  /** Imagem de compartilhamento. Padrão: `/banner.png`. */
  image?: string;
}

/**
 * Monta `meta` e `links` do `<head>` a partir dos metadados do site, com
 * Open Graph, Twitter e favicons. Os roots dos apps só passam a config e o CSS.
 */
export function createSiteHead(
  metadata: SiteHeadMetadata,
  { appCss, image = "/banner.png" }: CreateSiteHeadOptions
) {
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
      { property: "og:image", content: image },
      { property: "og:image:alt", content: metadata.siteName },
      { property: "og:image:height", content: "630" },
      { property: "og:image:width", content: "1200" },
      { name: "twitter:card", content: metadata.card },
      { name: "twitter:title", content: metadata.title },
      { name: "twitter:description", content: metadata.description },
      { name: "twitter:image", content: image },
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
}
