import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { NavMenuLink01 } from "@stack2027/ui/components/layouts/navbar/inc/nav-menu-link-01";
import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { Button } from "@stack2027/ui/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@stack2027/ui/components/ui/collapsible";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@stack2027/ui/components/ui/sheet";
import {
  isHrefActive,
  isNavigableHref,
} from "@stack2027/ui/lib/is-href-active";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, Menu, X } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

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
          branchActive && "bg-muted/50 text-foreground font-medium"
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
        <div className="border-border/60 mt-1 flex flex-col gap-1 border-l pl-3">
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
  const items = link.children ?? [];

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
  /** Marca exibida no topo do menu; assume o lugar do título. */
  brand?: BrandLogo01Sources;
  /** Rodapé opcional (ex.: ações de conta), fechado ao clicar. */
  footer?: ReactNode;
  /** Links exibidos no menu mobile. */
  links?: readonly NavbarLink[];
  /** Nome exibido como marca quando não há `brand`. */
  siteName?: string;
}

/**
 * Menu mobile em `Sheet` lateral com a mesma anatomia da sidebar: marca e
 * fechar no topo, navegação rolável e rodapé opcional. Foco preso, `Esc` e
 * overlay vêm do Base UI; o menu fecha ao navegar.
 */
export function MobileNav01({
  brand,
  footer,
  links = [],
  siteName,
}: MobileNav01Props) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  // Fecha o menu ao navegar, inclusive por histórico do navegador.
  const lastPathname = useRef(pathname);
  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname;
      setOpen(false);
    }
  }, [pathname]);

  const displayName = siteName?.trim();
  const hasBrand = Boolean(brand || displayName);

  let brandContent: ReactNode = null;
  if (brand) {
    brandContent = <BrandLogo01 brand={brand} onClick={handleClose} />;
  } else if (displayName) {
    brandContent = (
      <Link
        className="text-foreground text-lg font-semibold tracking-tight hover:opacity-80"
        onClick={handleClose}
        to="/"
      >
        {displayName}
      </Link>
    );
  }

  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger
        render={
          <Button
            aria-label="Abrir menu de navegação"
            className="md:hidden"
            size="icon"
            type="button"
            variant="ghost"
          />
        }
      >
        <Menu aria-hidden="true" className="size-4" />
      </SheetTrigger>
      <SheetContent
        className="gap-0 p-0 md:hidden"
        showCloseButton={false}
        side="right"
      >
        <SheetHeader className="border-border/60 dark:bg-primary flex h-(--app-header-height) flex-row items-center justify-between gap-2 border-b p-0 pr-2 pl-4">
          {brandContent}
          <SheetTitle className={cn(hasBrand && "sr-only")}>Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Navegação do site
          </SheetDescription>
          <SheetClose
            render={
              <Button
                aria-label="Fechar menu"
                size="icon-sm"
                type="button"
                variant="ghost"
              />
            }
          >
            <X aria-hidden="true" className="size-4" />
          </SheetClose>
        </SheetHeader>
        <nav
          aria-label="Navegação mobile"
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-4"
        >
          {links.map((link) => (
            <MobileNavItem
              key={linkKey(link)}
              link={link}
              onNavigate={handleClose}
              pathname={pathname}
            />
          ))}
        </nav>
        {footer ? (
          <SheetFooter
            className="border-border/60 border-t p-4"
            onClick={handleClose}
          >
            {footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
