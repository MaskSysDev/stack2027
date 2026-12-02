import type { Hero01Props } from "@stack2027/ui/components/blocks/hero-01";
import type { SectionFeatures01Props } from "@stack2027/ui/components/blocks/section-features-01";
import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import type { WebFooter01Props } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import type { HeaderAuthActions01Props } from "@stack2027/ui/components/layouts/header/header-auth-actions-01";
import type { WebHeader01Props } from "@stack2027/ui/components/layouts/header/web-header-01";
import { Icons } from "@stack2027/ui/components/layouts/icons";
import type { AppSidebar01Props } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  ClipboardList,
  Clock3,
  Folder,
  Globe2,
  HelpCircle,
  LayoutDashboard,
  Settings,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";

interface SiteLink {
  href: string;
  label: string;
}

interface SiteNavLink extends SiteLink {
  description?: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  items?: readonly SiteNavLink[];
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
  appName: string;
  description: string;
  homeSiteName: string;
  locale: string;
  metadata: SiteMetadata;
  navLinks: readonly SiteNavLink[];
}

/** Metadados públicos do painel — `noindex` evita indexação administrativa. */
const metadata = {
  card: "summary",
  description:
    "Plataforma moderna construída com stack2027. Layout responsivo, tema claro/escuro e pronto para escalar.",
  locale: "pt-BR",
  robots: "noindex, nofollow",
  siteName: "AdminSys",
  title: "AdminSys",
  type: "website",
} as const satisfies SiteMetadata;

/**
 * Configuração pública do AdminSys.
 *
 * AVISO: esta config é pública por definição — vai para o bundle do cliente.
 * Nunca colocar secrets, tokens, dados privados ou informações de tenant.
 * Dados do proprietário do sistema virão de API/DB quando existirem.
 */
export const siteConfig = {
  appName: metadata.siteName,
  description: metadata.description,
  homeSiteName: "AdminSys",
  locale: metadata.locale,
  metadata,
  navLinks: [
    { href: "/", label: "Início" },
    { href: "/about", label: "Sobre" },
    { href: "/contact", label: "Contato" },
    {
      href: "#",
      label: "Painel",
      items: [
        {
          description: "Visão geral e métricas",
          href: "/dashboard",
          icon: LayoutDashboard,
          label: "Dashboard",
        },
        {
          description: "Gerenciar contas e permissões",
          href: "/users",
          icon: Users,
          label: "Usuários",
        },
      ],
    },
  ],
} as const satisfies SiteConfig;

/**
 * Marca do AdminSys. Os SVGs nomeados como `logo-dark` têm texto escuro (tema
 * claro) e os `logo-light` têm texto claro (tema escuro).
 */
export const brand01Data = {
  alt: siteConfig.appName,
  darkSrc: "/assets/images/logo/logo-light.svg",
  height: 40,
  iconSrc: "/assets/images/icon/icon.svg",
  lightSrc: "/assets/images/logo/logo-dark.svg",
  width: 159,
} as const satisfies BrandLogo01Props["brand"];

/** Navegação do shell do painel. Dados estáticos enquanto não há menu dinâmico. */
export const appShell01Data = {
  brand: brand01Data,
  navGroups: [
    {
      title: "Visão geral",
      items: [
        { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/em-breve/tarefas", icon: ClipboardList, label: "Tarefas" },
        { href: "/em-breve/roadmap", icon: BarChart3, label: "Roadmap" },
      ],
    },
    {
      title: "Projetos",
      items: [
        {
          children: [
            { href: "/em-breve/projeto-alpha", label: "Projeto Alpha" },
            { href: "/em-breve/projeto-beta", label: "Projeto Beta" },
            { href: "/em-breve/projeto-gamma", label: "Projeto Gamma" },
          ],
          defaultOpen: true,
          href: "/em-breve/projetos-ativos",
          icon: Briefcase,
          label: "Projetos ativos",
        },
        {
          children: [
            { href: "/em-breve/arquivo-2025", label: "Arquivo 2025" },
            { href: "/em-breve/arquivo-2024", label: "Arquivo 2024" },
          ],
          href: "/em-breve/arquivados",
          icon: Folder,
          label: "Arquivados",
        },
      ],
    },
    {
      title: "Equipe",
      items: [
        { href: "/users", icon: Users, label: "Usuários" },
        { href: "/em-breve/sprints", icon: Clock3, label: "Sprints" },
        { href: "/em-breve/aprovacoes", icon: BadgeCheck, label: "Aprovações" },
        { href: "/em-breve/avaliacoes", icon: Star, label: "Avaliações" },
      ],
    },
    {
      title: "Espaço de trabalho",
      items: [
        { href: "/em-breve/integracoes", icon: Globe2, label: "Integrações" },
        { href: "/em-breve/automacoes", icon: Sparkles, label: "Automações" },
      ],
    },
    {
      title: "Suporte",
      items: [
        {
          href: "/em-breve/ajuda",
          icon: HelpCircle,
          label: "Central de ajuda",
        },
        {
          href: "/em-breve/configuracoes",
          icon: Settings,
          label: "Configurações",
        },
      ],
    },
  ],
} as const satisfies Pick<AppSidebar01Props, "brand" | "navGroups">;

/** Props das ações de conta no header da home pública (sem auth por enquanto). */
export const authActions01Data = {
  loginHref: "/login",
  loginLabel: "Entrar",
  registerHref: "/register",
  registerLabel: "Criar conta",
} as const satisfies HeaderAuthActions01Props;

/** Props do `WebHeader01` usado na home pública do AdminSys. */
export const header01Data = {
  brand: brand01Data,
  navLinks: siteConfig.navLinks,
  siteName: siteConfig.appName,
} as const satisfies WebHeader01Props;

/**
 * Props do `WebFooter01` usado na home pública do AdminSys.
 *
 * As URLs apontam para as páginas raiz das redes como placeholder; troque
 * pelos perfis oficiais quando existirem.
 */
export const footer01Data = {
  siteName: siteConfig.appName,
  socialLinks: [
    {
      href: "https://www.facebook.com/",
      icon: Icons.facebook,
      label: "Facebook",
    },
    {
      href: "https://www.instagram.com/",
      icon: Icons.instagram,
      label: "Instagram",
    },
    {
      href: "https://www.youtube.com/",
      icon: Icons.youtube,
      label: "YouTube",
    },
  ],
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
