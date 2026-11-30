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
