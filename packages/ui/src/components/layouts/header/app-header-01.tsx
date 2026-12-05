import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { HeaderBar01 } from "@stack2027/ui/components/layouts/header/header-bar-01";
import { AppBreadcrumb01 } from "@stack2027/ui/components/layouts/header/inc/app-breadcrumb-01";
import { Navbar01 } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import type { AppSidebar01NavGroup } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import { Separator } from "@stack2027/ui/components/ui/separator";
import { SidebarTrigger } from "@stack2027/ui/components/ui/sidebar";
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
 * Header do painel com gatilho da sidebar, marca compacta no mobile,
 * breadcrumb no desktop e ações. Compõe o `Navbar01` com os slots
 * `left`/`center`/`right`. Com `showSidebarTrigger`, precisa estar dentro de um
 * `SidebarProvider`.
 */
export function AppHeader01({
  actions,
  brand,
  className,
  navGroups,
  showSidebarTrigger = true,
}: AppHeader01Props) {
  return (
    <HeaderBar01 className={className}>
      <Navbar01
        center={
          <div className="hidden md:block">
            <AppBreadcrumb01 brand={brand} navGroups={navGroups} />
          </div>
        }
        centerAlign="start"
        className="px-4"
        contained={false}
        left={
          <>
            {showSidebarTrigger ? (
              <>
                <SidebarTrigger
                  aria-label="Alternar barra lateral"
                  className="-ml-1"
                  size="icon"
                />
                <Separator
                  className="mx-2 hidden md:block"
                  orientation="vertical"
                />
              </>
            ) : null}
            <div className="md:hidden">
              <BrandLogo01 brand={brand} compact />
            </div>
          </>
        }
        right={actions}
      />
    </HeaderBar01>
  );
}
