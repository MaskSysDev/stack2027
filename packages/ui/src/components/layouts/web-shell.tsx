import type { SiteFooterProps } from "@stack2027/ui/components/layouts/site-footer";
import { SiteFooter } from "@stack2027/ui/components/layouts/site-footer";
import type { SiteNavbarProps } from "@stack2027/ui/components/layouts/site-navbar";
import { SiteNavbar } from "@stack2027/ui/components/layouts/site-navbar";
import type { ReactNode } from "react";

export interface WebShellProps {
  /** Conteúdo principal da página. */
  children: ReactNode;
  /** Props repassadas ao SiteFooter. */
  footerProps?: SiteFooterProps;
  /** Props repassadas ao SiteNavbar. */
  navbarProps?: SiteNavbarProps;
}

/**
 * Shell do site público (SiteSys).
 * Compõe SiteNavbar + children + SiteFooter em um layout de coluna full-height.
 */
export function WebShell({
  children,
  navbarProps,
  footerProps,
}: WebShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteNavbar {...navbarProps} />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter {...footerProps} />
    </div>
  );
}
