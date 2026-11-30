import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Button } from "@stack2027/ui/components/ui/button";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const MOBILE_MENU_ID = "web-mobile-menu-01";

export interface MobileNav01Props {
  /** Links exibidos no menu mobile. */
  links?: readonly NavbarLink[];
}

/** Botão e painel do menu mobile, com fechamento por Esc e troca de rota. */
export function MobileNav01({ links = [] }: MobileNav01Props) {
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

  // Fecha o menu ao navegar, inclusive por histórico do navegador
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
    <>
      <Button
        aria-controls={MOBILE_MENU_ID}
        aria-expanded={menuOpen}
        aria-label={
          menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
        }
        className="md:hidden"
        onClick={handleToggleMenu}
        size="icon"
        type="button"
        variant="outline"
      >
        {menuOpen ? (
          <X aria-hidden="true" className="size-4" />
        ) : (
          <Menu aria-hidden="true" className="size-4" />
        )}
      </Button>

      {/* Sempre no DOM para manter aria-controls válido */}
      <div
        className={cn(
          "absolute inset-x-0 top-full border-border/60 border-t bg-background px-4 py-3 shadow-md md:hidden",
          menuOpen ? "block" : "hidden"
        )}
        id={MOBILE_MENU_ID}
      >
        <nav
          aria-label="Navegação mobile"
          className="mx-auto flex max-w-screen-2xl flex-col gap-1"
        >
          {links.map((link) => (
            <Link
              activeProps={{
                className:
                  "rounded-md bg-muted px-3 py-2 font-medium text-foreground text-sm",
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
    </>
  );
}
