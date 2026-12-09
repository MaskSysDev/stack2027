import type { Hero01Props } from "@stack2027/ui/components/blocks/hero-01";
import type { SectionFeatures01Props } from "@stack2027/ui/components/blocks/section-features-01";
import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import type { WebFooter01Props } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import type { WebHeader01Props } from "@stack2027/ui/components/layouts/header/web-header-01";
import { Icons } from "@stack2027/ui/components/layouts/icons";

interface SiteLink {
  href: string;
  label: string;
}

interface SiteMetadata {
  card: string;
  description: string;
  locale: string;
  robots: string;
  siteName: string;
  title: string;
  type: string;
}

interface SiteConfig {
  description: string;
  footerLinks: readonly SiteLink[];
  locale: string;
  metadata: SiteMetadata;
  navLinks: readonly SiteLink[];
  siteName: string;
}

/** Metadados públicos usados no `<head>` — sem domínio/canonical (env futura). */
const metadata = {
  card: "summary",
  description:
    "Plataforma moderna construída com stack2027. Layout responsivo, tema claro/escuro e pronto para escalar.",
  locale: "pt-BR",
  robots: "index, follow",
  siteName: "SiteSys",
  title: "SiteSys",
  type: "website",
} as const satisfies SiteMetadata;

/**
 * Configuração pública do SiteSys.
 *
 * AVISO: esta config é pública por definição — vai para o bundle do cliente.
 * Nunca colocar secrets, tokens, dados privados ou informações de tenant.
 * Dados do proprietário do sistema virão de API/DB quando existirem.
 */
export const siteConfig = {
  description: metadata.description,
  footerLinks: [
    { href: "/privacy", label: "Privacidade" },
    { href: "/terms", label: "Termos" },
  ],
  locale: metadata.locale,
  metadata,
  navLinks: [
    { href: "/", label: "Início" },
    { href: "/about", label: "Sobre" },
    { href: "/contact", label: "Contato" },
  ],
  siteName: metadata.siteName,
} as const satisfies SiteConfig;

/**
 * Marca do SiteSys. Os SVGs nomeados como `logo-dark` têm texto escuro (tema
 * claro) e os `logo-light` têm texto claro (tema escuro).
 */
export const brand01Data = {
  alt: siteConfig.siteName,
  darkSrc: "/assets/images/logo/logo-light.svg",
  height: 40,
  iconSrc: "/assets/images/icon/icon.svg",
  lightSrc: "/assets/images/logo/logo-dark.svg",
  width: 119,
} as const satisfies BrandLogo01Props["brand"];

/** Props do `WebHeader01` — a rota só faz `<WebHeader01 {...header01Data} />`. */
export const header01Data = {
  brand: brand01Data,
  navLinks: siteConfig.navLinks,
  siteName: siteConfig.siteName,
} as const satisfies WebHeader01Props;

/** Props do `WebFooter01`. */
export const footer01Data = {
  links: siteConfig.footerLinks,
  siteName: siteConfig.siteName,
} as const satisfies WebFooter01Props;

/** Props do `Hero01` da home. */
export const hero01Data = {
  badge: "Em desenvolvimento",
  description: siteConfig.description,
  headline: `Bem-vindo ao ${siteConfig.siteName}`,
  primaryAction: { href: "/about", label: "Saiba mais" },
  secondaryAction: { href: "/contact", label: "Fale conosco" },
} as const satisfies Hero01Props;

/** Props do `SectionFeatures01` com as tecnologias usadas no projeto. */
export const sectionFeatures01Data = {
  description:
    "Base moderna, tipada e modular para evoluir o produto sem retrabalho.",
  features: [
    {
      description: "Interface declarativa com Server Components e React 19.",
      icon: Icons.react,
      title: "React 19",
    },
    {
      description:
        "Rotas tipadas, file-based e SSR com TanStack Start e Router.",
      icon: Icons.tanstack,
      title: "TanStack Start",
    },
    {
      description: "Tipagem rigorosa de ponta a ponta com TypeScript.",
      icon: Icons.typescript,
      title: "TypeScript",
    },
    {
      description: "Estilização utilitária e temas com Tailwind CSS v4.",
      icon: Icons.tailwind,
      title: "Tailwind CSS v4",
    },
    {
      description: "Componentes acessíveis sobre Base UI via shadcn/ui.",
      icon: Icons.shadcn,
      title: "shadcn/ui",
    },
    {
      description:
        "Build rápido com Vite e qualidade garantida por Ultracite/Biome.",
      icon: Icons.vite,
      title: "Vite + Ultracite",
    },
  ],
  title: "Tecnologias e recursos",
} as const satisfies SectionFeatures01Props;
