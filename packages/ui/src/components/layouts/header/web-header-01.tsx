import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import type { MainNav01Props } from "@stack2027/ui/components/layouts/navbar/inc/main-nav-01";
import { MainNav01 } from "@stack2027/ui/components/layouts/navbar/inc/main-nav-01";
import { MobileNav01 } from "@stack2027/ui/components/layouts/navbar/inc/mobile-nav-01";
import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Navbar01 } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export interface WebHeader01Props {
  /** Ações extras à direita (ex.: login). */
  actions?: ReactNode;
  /** Marca exibida à esquerda; substitui o texto quando informada. */
  brand?: BrandLogo01Props["brand"];
  /** Classes extras aplicadas ao `<header>`. */
  className?: string;
  /** Links exibidos na navegação desktop e mobile. */
  navLinks?: readonly NavbarLink[];
  /** Direção dos links dentro do slot central. */
  navPosition?: MainNav01Props["navPosition"];
  /** Nome exibido como marca. */
  siteName?: string;
}

/**
 * Header sticky do site público, composto a partir de slots de navegação.
 * Monta o menu mobile a partir dos mesmos `navLinks` da navegação desktop.
 */
export function WebHeader01({
  actions,
  brand,
  className,
  navLinks = [],
  navPosition = "start",
  siteName,
}: WebHeader01Props) {
  const displayName = siteName?.trim();

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-(--app-header-height) w-full items-center border-border/80 border-b bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/50",
        className
      )}
    >
      <Navbar01
        center={
          <MainNav01
            className="hidden md:flex"
            links={navLinks}
            navPosition={navPosition}
          />
        }
        left={
          brand ? (
            <BrandLogo01 brand={brand} />
          ) : (
            displayName && (
              <Link
                className="font-semibold text-foreground text-xl tracking-tight hover:opacity-80"
                to="/"
              >
                {displayName}
              </Link>
            )
          )
        }
        right={
          <>
            {actions}
            {navLinks.length > 0 ? <MobileNav01 links={navLinks} /> : null}
          </>
        }
      />
    </header>
  );
}
