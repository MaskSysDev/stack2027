import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { AppBreadcrumb01 } from "@stack2027/ui/components/layouts/header/inc/app-breadcrumb-01";
import type { AppSidebar01NavGroup } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import { Separator } from "@stack2027/ui/components/ui/separator";
import { SidebarTrigger } from "@stack2027/ui/components/ui/sidebar";
import { cn } from "@stack2027/ui/lib/utils";
import type { ReactNode } from "react";

export interface AppHeader01Props {
  /** Ações exibidas à direita (ex.: `<ThemeToggle />`). */
  actions?: ReactNode;
  /** Caminhos da marca (SVGs por tema). */
  brand: BrandLogo01Sources;
  /** Classes extras no `<header>`. */
  className?: string;
  /** Navegação usada para montar o breadcrumb. */
  navGroups: readonly AppSidebar01NavGroup[];
  /**
   * Exibe o gatilho da sidebar. Padrão: `true`. Desative para usar o header
   * fora de um `SidebarProvider` (ex.: rotas públicas).
   */
  showSidebarTrigger?: boolean;
}

/**
 * Header do painel com gatilho da sidebar, marca compacta, breadcrumb e ações.
 * Com `showSidebarTrigger`, precisa estar dentro de um `SidebarProvider`.
 */
export function AppHeader01({
  actions,
  brand,
  className,
  navGroups,
  showSidebarTrigger = true,
}: AppHeader01Props) {
  return (
    <header
      className={cn(
        "flex h-(--app-header-height) shrink-0 items-center gap-2 border-border/60 border-b px-4",
        className
      )}
    >
      {showSidebarTrigger ? (
        <>
          <SidebarTrigger className="-ml-1" />
          <Separator className="mx-2 hidden md:block" orientation="vertical" />
        </>
      ) : null}
      <div className="md:hidden">
        <BrandLogo01 brand={brand} compact />
      </div>
      <div className="hidden md:block">
        <AppBreadcrumb01 brand={brand} navGroups={navGroups} />
      </div>
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </header>
  );
}
