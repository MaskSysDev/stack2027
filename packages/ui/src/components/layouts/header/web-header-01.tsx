import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { HeaderBar01 } from "@stack2027/ui/components/layouts/header/header-bar-01";
import type { MainNav01Props } from "@stack2027/ui/components/layouts/navbar/inc/main-nav-01";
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
  /** Classes extras aplicadas ao `<header>`. */
  className?: string;
  /** Conteúdo opcional do rodapé do menu mobile (ex.: ações de conta). */
  mobileFooter?: ReactNode;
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
  mobileFooter,
  navPosition = "start",
  siteName,
}: WebHeader01Props) {
  const displayName = siteName?.trim();

  return (
    <HeaderBar01 className={className} sticky>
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
                className="text-foreground text-xl font-semibold tracking-tight hover:opacity-80"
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
            {navLinks.length > 0 ? (
              <MobileNav01
                brand={brand}
                footer={mobileFooter}
                links={navLinks}
                siteName={displayName}
              />
            ) : null}
          </>
        }
      />
    </HeaderBar01>
  );
}
