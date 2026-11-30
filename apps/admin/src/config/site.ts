import type { Hero01Props } from "@stack2027/ui/components/blocks/hero-01";
import type { SectionFeatures01Props } from "@stack2027/ui/components/blocks/section-features-01";
import type { WebFooter01Props } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import type { WebHeader01Props } from "@stack2027/ui/components/layouts/header/web-header-01";
import { Icons } from "@stack2027/ui/components/layouts/icons";

interface SiteLink {
  href: string;
  label: string;
}

interface SiteMetadata {
  title: string;
}

interface SiteConfig {
  appName: string;
  description: string;
  homeSiteName: string;
  locale: string;
  metadata: SiteMetadata;
  navLinks: readonly SiteLink[];
}

/**
 * Configuração pública do AdminSys.
 *
 * AVISO: esta config é pública por definição — vai para o bundle do cliente.
 * Nunca colocar secrets, tokens, dados privados ou informações de tenant.
 * Dados do proprietário do sistema virão de API/DB quando existirem.
 */
export const siteConfig = {
  appName: "AdminSys",
  description:
    "Plataforma moderna construída com stack2027. Layout responsivo, tema claro/escuro e pronto para escalar.",
  homeSiteName: "AdminSys",
  locale: "pt-BR",
  metadata: { title: "AdminSys" },
  navLinks: [
    { href: "/", label: "Início" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/users", label: "Usuários" },
  ],
} as const satisfies SiteConfig;

/** Props do `WebHeader01` usado na home pública do AdminSys. */
export const header01Data = {
  navLinks: siteConfig.navLinks,
  siteName: siteConfig.appName,
} as const satisfies WebHeader01Props;

/** Props do `WebFooter01` usado na home pública do AdminSys. */
export const footer01Data = {
  siteName: siteConfig.appName,
} as const satisfies WebFooter01Props;

/** Props do `Hero01` da home do AdminSys. */
export const hero01Data = {
  badge: "Em desenvolvimento",
  description: siteConfig.description,
  headline: `Bem-vindo ao ${siteConfig.homeSiteName}`,
  primaryAction: { href: "/dashboard", label: "Acessar o painel" },
  secondaryAction: { href: "/users", label: "Ver usuários" },
} as const satisfies Hero01Props;

/** Mesmas tecnologias da home pública, com foco no painel. */
export const sectionFeatures01Data = {
  description:
    "Base moderna, tipada e modular para evoluir o painel sem retrabalho.",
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
