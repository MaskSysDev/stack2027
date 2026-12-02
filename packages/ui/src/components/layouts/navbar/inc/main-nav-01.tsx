import { NavMenuLink01 } from "@stack2027/ui/components/layouts/navbar/inc/nav-menu-link-01";
import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@stack2027/ui/components/ui/navigation-menu";
import { isHrefActive } from "@stack2027/ui/lib/is-href-active";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";

export interface MainNav01Props {
  /** Classes extras para o `<nav>`. */
  className?: string;
  /** Links exibidos na navegação desktop. */
  links?: readonly NavbarLink[];
  /** Direção dos links dentro da largura total do slot. */
  navPosition?: "start" | "left" | "center" | "right" | "end";
}

const navPositionClassName = {
  center: "justify-center",
  end: "justify-end",
  left: "justify-start",
  right: "justify-end",
  start: "justify-start",
} as const;

const activeLinkClassName =
  "data-active:font-medium data-active:text-foreground";

/** Navegação desktop do site público. */
export function MainNav01({
  className,
  links = [],
  navPosition = "start",
}: MainNav01Props) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  if (links.length === 0) {
    return null;
  }

  return (
    <NavigationMenu
      aria-label="Navegação principal"
      className={cn("w-full max-w-none", className)}
    >
      <NavigationMenuList
        className={cn(navPositionClassName[navPosition], "gap-2")}
      >
        {links.map((link) => {
          const Icon = link.icon;
          const items = link.items ?? [];
          const branchActive = items.some((item) =>
            isHrefActive(pathname, item.href)
          );
          const hasRichItems = items.some(
            (item) => item.icon || item.description
          );

          if (items.length === 0) {
            return (
              <NavigationMenuItem key={link.href}>
                <NavigationMenuLink
                  active={isHrefActive(pathname, link.href)}
                  className={cn(activeLinkClassName, "px-4")}
                  render={<Link to={link.href} />}
                >
                  {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
                  {link.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          }

          return (
            <NavigationMenuItem key={link.href}>
              <NavigationMenuTrigger
                className={cn(
                  branchActive && "bg-muted/50 text-foreground",
                  "px-4"
                )}
              >
                <span className="inline-flex items-center gap-2">
                  {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
                  {link.label}
                </span>
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                {hasRichItems ? (
                  <div className="grid w-lg grid-cols-2 gap-1 rounded-lg border bg-card p-2 shadow">
                    {items.map((item) => (
                      <NavigationMenuLink
                        active={isHrefActive(pathname, item.href)}
                        className="rounded-lg p-2"
                        key={item.href}
                        render={<Link to={item.href} />}
                      >
                        <NavMenuLink01 link={item} />
                      </NavigationMenuLink>
                    ))}
                  </div>
                ) : (
                  <ul className="grid w-56 gap-1">
                    {items.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink
                          active={isHrefActive(pathname, item.href)}
                          className={activeLinkClassName}
                          render={<Link to={item.href} />}
                        >
                          {item.label}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                )}
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
