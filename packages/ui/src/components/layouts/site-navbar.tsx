import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { Button } from "@stack2027/ui/components/ui/button";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/** Representa um link de navegação da barra de navegação do site. */
export interface SiteNavLink {
  href: string;
  label: string;
}

export interface SiteNavbarProps {
  /** Ações extras exibidas à direita (ex.: login). */
  actions?: ReactNode;
  /** Links de navegação exibidos no menu. */
  navLinks?: readonly SiteNavLink[];
  /** Nome do site exibido no logotipo. */
  siteName?: string;
}

/** Barra de navegação responsiva do site público (SiteSys). */
export function SiteNavbar({
  actions,
  navLinks = [],
  siteName = "SiteSys",
}: SiteNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const handleToggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // Fecha o menu mobile ao navegar (inclusive por histórico do navegador)
  const lastPathname = useRef(pathname);
  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname;
      setMenuOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-transparent border-b",
        "bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60",
        "transition-colors duration-200"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logotipo */}
        <Link
          className="font-bold text-foreground text-xl tracking-tight hover:opacity-80"
          to="/"
        >
          {siteName}
        </Link>

        {/* Navegação desktop */}
        {navLinks.length > 0 && (
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <Link
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground text-sm transition-colors hover:text-foreground"
                key={link.href}
                to={link.href}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Ações à direita */}
        <div className="flex items-center gap-2">
          {actions}
          <ThemeToggle />

          {/* Botão de menu mobile */}
          {navLinks.length > 0 && (
            <Button
              aria-controls="mobile-menu"
              aria-expanded={menuOpen}
              aria-label={
                menuOpen
                  ? "Fechar menu de navegação"
                  : "Abrir menu de navegação"
              }
              className="md:hidden"
              onClick={handleToggleMenu}
              size="icon"
              variant="outline"
            >
              {menuOpen ? (
                <X aria-hidden="true" className="size-4" />
              ) : (
                <Menu aria-hidden="true" className="size-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Menu mobile — sempre no DOM para manter aria-controls válido */}
      <div
        className={cn(
          "border-border/60 border-t bg-background px-4 py-3 md:hidden",
          !menuOpen && "hidden"
        )}
        id="mobile-menu"
      >
        <nav className="flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              activeProps={{
                className:
                  "bg-muted text-foreground font-medium rounded-md px-3 py-2 text-sm",
              }}
              className="rounded-md px-3 py-2 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground"
              key={link.href}
              onClick={handleCloseMenu}
              to={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
