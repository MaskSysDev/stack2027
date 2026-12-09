import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import type {
  AppSidebar01NavGroup,
  AppSidebar01NavItem,
} from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@stack2027/ui/components/ui/breadcrumb";
import {
  isHrefActive,
  isNavigableHref,
} from "@stack2027/ui/lib/is-href-active";
import { Link, useRouterState } from "@tanstack/react-router";
import { Fragment } from "react";

export interface AppBreadcrumb01Props {
  /** Caminhos da marca; o nome é usado quando a rota não está na navegação. */
  brand: BrandLogo01Sources;
  /** Navegação usada para montar a trilha a partir do pathname. */
  navGroups: readonly AppSidebar01NavGroup[];
}

interface TrailCrumb {
  href?: string;
  id: string;
  label: string;
}

const toItemCrumb = (item: AppSidebar01NavItem): TrailCrumb => ({
  href: isNavigableHref(item.href) ? item.href : undefined,
  id: `item:${item.label}:${item.href ?? ""}`,
  label: item.label,
});

const findGroupTrail = (
  group: AppSidebar01NavGroup,
  pathname: string
): readonly TrailCrumb[] | undefined => {
  for (const item of group.items) {
    const child = item.children?.find((entry) =>
      isHrefActive(pathname, entry.href)
    );
    if (child) {
      return [
        { id: `group:${group.title}`, label: group.title },
        toItemCrumb(item),
        toItemCrumb(child),
      ];
    }

    if (isHrefActive(pathname, item.href)) {
      return [
        { id: `group:${group.title}`, label: group.title },
        toItemCrumb(item),
      ];
    }
  }
};

const findTrail = (
  navGroups: readonly AppSidebar01NavGroup[],
  pathname: string
): readonly TrailCrumb[] => {
  for (const group of navGroups) {
    const trail = findGroupTrail(group, pathname);
    if (trail) {
      return trail;
    }
  }

  return [];
};

const TrailCrumbContent = ({
  crumb,
  isLast,
}: {
  crumb: TrailCrumb;
  isLast: boolean;
}) => {
  if (isLast) {
    return <BreadcrumbPage>{crumb.label}</BreadcrumbPage>;
  }

  if (crumb.href) {
    return (
      <BreadcrumbLink render={<Link to={crumb.href} />}>
        {crumb.label}
      </BreadcrumbLink>
    );
  }

  return <span className="text-muted-foreground">{crumb.label}</span>;
};

/** Trilha de navegação derivada do pathname e dos grupos da sidebar. */
export function AppBreadcrumb01({ brand, navGroups }: AppBreadcrumb01Props) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const trail = findTrail(navGroups, pathname);

  if (trail.length === 0) {
    return <span className="text-foreground font-semibold">{brand.alt}</span>;
  }

  return (
    <Breadcrumb aria-label="Trilha de navegação">
      <BreadcrumbList>
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;
          const style = { animationDelay: `${index * 50}ms` };

          return (
            <Fragment key={crumb.id}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem
                className="fade-in-0 slide-in-from-bottom-1 animate-in fill-mode-both duration-300 motion-reduce:animate-none"
                style={style}
              >
                <TrailCrumbContent crumb={crumb} isLast={isLast} />
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
