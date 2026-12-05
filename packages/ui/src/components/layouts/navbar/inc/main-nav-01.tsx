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
import {
  isHrefActive,
  isNavigableHref,
} from "@stack2027/ui/lib/is-href-active";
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

const linkKey = (link: NavbarLink) => `${link.label}:${link.href ?? ""}`;

const MainNavSubItem = ({
  item,
  pathname,
  rich,
}: {
  item: NavbarLink;
  pathname: string;
  rich: boolean;
}) => {
  const targetHref = isNavigableHref(item.href) ? item.href : undefined;
  const active = isHrefActive(pathname, targetHref);

  if (rich) {
    if (!targetHref) {
      return (
        <span className="flex cursor-not-allowed items-center gap-2 rounded-lg p-2 text-sm opacity-50">
          <NavMenuLink01 link={item} />
        </span>
      );
    }

    return (
      <NavigationMenuLink
        active={active}
        className="rounded-lg p-2"
        render={<Link to={targetHref} />}
      >
        <NavMenuLink01 link={item} />
      </NavigationMenuLink>
    );
  }

  if (!targetHref) {
    return (
      <li>
        <span className="flex cursor-not-allowed items-center gap-2 rounded-lg p-2 text-sm opacity-50">
          {item.label}
        </span>
      </li>
    );
  }

  return (
    <li>
      <NavigationMenuLink
        active={active}
        className={activeLinkClassName}
        render={<Link to={targetHref} />}
      >
        {item.label}
      </NavigationMenuLink>
    </li>
  );
};

const MainNavItem = ({
  link,
  pathname,
}: {
  link: NavbarLink;
  pathname: string;
}) => {
  const Icon = link.icon;
  const items = link.children ?? [];

  if (items.length === 0) {
    const targetHref = isNavigableHref(link.href) ? link.href : undefined;

    if (!targetHref) {
      return (
        <NavigationMenuItem>
          <span className="inline-flex h-9 cursor-not-allowed items-center gap-2 px-4 font-medium text-muted-foreground text-sm opacity-50">
            {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
            {link.label}
          </span>
        </NavigationMenuItem>
      );
    }

    return (
      <NavigationMenuItem>
        <NavigationMenuLink
          active={isHrefActive(pathname, targetHref)}
          className={cn(activeLinkClassName, "px-4")}
          render={<Link to={targetHref} />}
        >
          {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
          {link.label}
        </NavigationMenuLink>
      </NavigationMenuItem>
    );
  }

  const branchActive = items.some((item) => isHrefActive(pathname, item.href));
  const hasRichItems = items.some((item) => item.icon || item.description);

  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger
        className={cn(branchActive && "bg-muted/50 text-foreground", "px-4")}
      >
        <span className="inline-flex items-center gap-2">
          {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
          {link.label}
        </span>
      </NavigationMenuTrigger>
      <NavigationMenuContent>
        {hasRichItems ? (
          <div className="grid w-lg grid-cols-2 gap-1 p-1">
            {items.map((item) => (
              <MainNavSubItem
                item={item}
                key={linkKey(item)}
                pathname={pathname}
                rich
              />
            ))}
          </div>
        ) : (
          <ul className="grid w-56 gap-1">
            {items.map((item) => (
              <MainNavSubItem
                item={item}
                key={linkKey(item)}
                pathname={pathname}
                rich={false}
              />
            ))}
          </ul>
        )}
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
};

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
        {links.map((link) => (
          <MainNavItem key={linkKey(link)} link={link} pathname={pathname} />
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
