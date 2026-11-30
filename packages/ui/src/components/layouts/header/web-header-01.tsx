import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { MainNav01 } from "@stack2027/ui/components/layouts/navbar/inc/main-nav-01";
import { MobileNav01 } from "@stack2027/ui/components/layouts/navbar/inc/mobile-nav-01";
import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Navbar01 } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export interface WebHeader01Props {
  /** Ações extras à direita (ex.: login). */
  actions?: ReactNode;
  /** Marca exibida à esquerda; substitui o texto quando informada. */
  brand?: BrandLogo01Props["brand"];
  /** Links exibidos na navegação desktop e mobile. */
  navLinks?: readonly NavbarLink[];
  /** Nome exibido como marca. */
  siteName?: string;
}

/** Header sticky do site público, composto a partir de slots de navegação. */
export function WebHeader01({
  actions,
  brand,
  navLinks = [],
  siteName,
}: WebHeader01Props) {
  const displayName = siteName?.trim();

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center border-border/80 border-b bg-background/95 backdrop-blur-sm transition-colors duration-200 supports-backdrop-filter:bg-background/60">
      <Navbar01
        actionsCenter={<MainNav01 links={navLinks} />}
        actionsLeft={
          brand ? (
            <BrandLogo01 brand={brand} />
          ) : (
            displayName && (
              <Link
                className="sr-only font-semibold text-3xl text-foreground tracking-tight hover:opacity-80"
                to="/"
              >
                {displayName}
              </Link>
            )
          )
        }
        actionsRight={
          <div className="flex items-center gap-2">
            {actions}
            <ThemeToggle ariaLabel="Alternar tema" />
            {navLinks.length > 0 ? <MobileNav01 links={navLinks} /> : null}
          </div>
        }
      />
    </header>
  );
}
