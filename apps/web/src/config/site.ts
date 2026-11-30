interface SiteLink {
  href: string;
  label: string;
}

interface SiteMetadata {
  title: string;
}

interface SiteConfig {
  description: string;
  footerLinks: readonly SiteLink[];
  locale: string;
  metadata: SiteMetadata;
  navLinks: readonly SiteLink[];
  siteName: string;
}

/**
 * Configuração pública do SiteSys.
 *
 * AVISO: esta config é pública por definição — vai para o bundle do cliente.
 * Nunca colocar secrets, tokens, dados privados ou informações de tenant.
 * Dados do proprietário do sistema virão de API/DB quando existirem.
 */
export const siteConfig = {
  description:
    "Plataforma moderna construída com stack2027. Layout responsivo, tema claro/escuro e pronto para escalar.",
  footerLinks: [
    { href: "/privacy", label: "Privacidade" },
    { href: "/terms", label: "Termos" },
  ],
  locale: "pt-BR",
  metadata: { title: "SiteSys" },
  navLinks: [
    { href: "/", label: "Início" },
    { href: "/about", label: "Sobre" },
    { href: "/contact", label: "Contato" },
  ],
  siteName: "SiteSys",
} as const satisfies SiteConfig;
