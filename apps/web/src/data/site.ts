import type { SiteHomeProps } from "@stack2027/ui/components/blocks/site-home";
import { siteConfig } from "@/config/site";

/** Conteúdo estático da home do SiteSys. Substituir por dados reais no futuro. */
export const siteHome: SiteHomeProps = {
  badge: "Web Boilerplate",
  description: siteConfig.description,
  features: [
    {
      description:
        "Interface que funciona perfeitamente em qualquer dispositivo.",
      icon: "📱",
      title: "Responsivo",
    },
    {
      description: "Suporte nativo a temas claro e escuro com um clique.",
      icon: "🌙",
      title: "Tema Dinâmico",
    },
    {
      description: "Arquitetura modular pensada para crescer com o produto.",
      icon: "⚡",
      title: "Escalável",
    },
  ],
  headline: `Bem-vindo ao ${siteConfig.siteName}`,
  primaryAction: { label: "Começar agora" },
  secondaryAction: { label: "Saiba mais" },
  siteName: siteConfig.siteName,
};
