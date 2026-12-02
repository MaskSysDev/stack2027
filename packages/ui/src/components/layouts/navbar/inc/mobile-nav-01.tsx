import { NavMenuLink01 } from "@stack2027/ui/components/layouts/navbar/inc/nav-menu-link-01";
import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Button } from "@stack2027/ui/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@stack2027/ui/components/ui/collapsible";
import {
  isHrefActive,
  isNavigableHref,
} from "@stack2027/ui/lib/is-href-active";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const MOBILE_MENU_ID = "web-mobile-menu-01";

const linkClassName =
  "inline-flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground";
const activeLinkClassName =
  "inline-flex items-center gap-2 rounded-md bg-muted px-3 py-2 font-medium text-foreground text-sm";
const groupTriggerClassName =
  "group flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground";

const linkKey = (link: NavbarLink) => `${link.label}:${link.href ?? ""}`;

const MobileNavBranch = ({
  items,
  link,
  onNavigate,
  pathname,
}: {
  items: readonly NavbarLink[];
  link: NavbarLink;
  onNavigate: () => void;
  pathname: string;
}) => {
  const Icon = link.icon;
  const branchActive = items.some((item) => isHrefActive(pathname, item.href));
  const [open, setOpen] = useState(branchActive);

  useEffect(() => {
    if (branchActive) {
      setOpen(true);
    }
  }, [branchActive]);

  return (
    <Collapsible onOpenChange={setOpen} open={open}>
      <CollapsibleTrigger
        className={cn(
          groupTriggerClassName,
          branchActive && "bg-muted/50 font-medium text-foreground"
        )}
      >
        <span className="flex items-center gap-2">
          {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
          {link.label}
        </span>
        <ChevronLeft
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-panel-open:-rotate-90 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="mt-1 flex flex-col gap-1 border-border/60 border-l pl-3">
          {items.map((item) => {
            const targetHref = isNavigableHref(item.href)
              ? item.href
              : undefined;
            if (!targetHref) {
              return (
                <span
                  aria-disabled="true"
                  className={cn(linkClassName, "cursor-not-allowed opacity-50")}
                  key={linkKey(item)}
                >
                  <NavMenuLink01 compact link={item} />
                </span>
              );
            }

            return (
              <Link
                activeProps={{ className: activeLinkClassName }}
                className={linkClassName}
                key={linkKey(item)}
                onClick={onNavigate}
                to={targetHref}
              >
                <NavMenuLink01 compact link={item} />
              </Link>
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const MobileNavItem = ({
  link,
  onNavigate,
  pathname,
}: {
  link: NavbarLink;
  onNavigate: () => void;
  pathname: string;
}) => {
  const Icon = link.icon;
  const items = link.items ?? [];

  if (items.length === 0) {
    const targetHref = isNavigableHref(link.href) ? link.href : undefined;
    if (!targetHref) {
      return (
        <span
          aria-disabled="true"
          className={cn(linkClassName, "cursor-not-allowed opacity-50")}
        >
          {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
          {link.label}
        </span>
      );
    }

    return (
      <Link
        activeProps={{ className: activeLinkClassName }}
        className={linkClassName}
        onClick={onNavigate}
        to={targetHref}
      >
        {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
        {link.label}
      </Link>
    );
  }

  return (
    <MobileNavBranch
      items={items}
      link={link}
      onNavigate={onNavigate}
      pathname={pathname}
    />
  );
};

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
            <MobileNavItem
              key={linkKey(link)}
              link={link}
              onNavigate={handleCloseMenu}
              pathname={pathname}
            />
          ))}
        </nav>
      </div>
    </>
  );
}
