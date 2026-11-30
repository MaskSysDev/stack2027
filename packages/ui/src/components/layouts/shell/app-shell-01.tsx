import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { SkipLink } from "@stack2027/ui/components/layouts/skip-link";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@stack2027/ui/components/ui/breadcrumb";
import { Button } from "@stack2027/ui/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@stack2027/ui/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stack2027/ui/components/ui/dropdown-menu";
import { ScrollArea } from "@stack2027/ui/components/ui/scroll-area";
import { Separator } from "@stack2027/ui/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@stack2027/ui/components/ui/sidebar";
import { cn } from "@stack2027/ui/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, ChevronsUpDown, LogOut, User, X } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import {
  type ComponentType,
  Fragment,
  type ReactNode,
  type SVGProps,
  useCallback,
} from "react";

/** Item de navegação do shell. */
export interface AppShell01NavItem {
  /** Subitens exibidos em um menu colapsável. */
  children?: readonly AppShell01NavItem[];
  /** Aberto por padrão quando tem subitens. */
  defaultOpen?: boolean;
  /** Rota de destino. */
  href: string;
  /** Ícone exibido antes do rótulo. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Texto exibido no menu. */
  label: string;
}

/** Grupo de navegação da sidebar. */
export interface AppShell01NavGroup {
  items: readonly AppShell01NavItem[];
  title: string;
}

/** Usuário exibido no rodapé da sidebar. */
export interface AppShell01User {
  avatarUrl?: string;
  email?: string;
  name: string;
}

export interface AppShell01Props {
  /** Caminhos da marca (SVGs por tema). */
  brand: BrandLogo01Sources;
  /** Conteúdo principal da rota. */
  children: ReactNode;
  /** Classes extras no contêiner raiz. */
  className?: string;
  /** Ações exibidas à direita do header (ex.: `<ThemeToggle />`). */
  headerActions?: ReactNode;
  /** Navegação da sidebar. */
  navGroups: readonly AppShell01NavGroup[];
  /** Usuário do rodapé; omitido esconde o bloco. */
  user?: AppShell01User;
}

const spring = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

/** Press feedback e a pílula ativa desenhada por `ActivePill`. */
const buttonMotion =
  "relative isolate overflow-visible transition-[width,height,padding,background-color,color,transform] duration-200 ease-out group-data-[collapsible=icon]:overflow-hidden active:scale-[0.98] data-active:bg-transparent data-active:hover:bg-sidebar-accent/60 motion-reduce:transition-none motion-reduce:active:scale-100";

const ActivePill = () => {
  const { isMobile } = useSidebar();

  return (
    <motion.span
      className="absolute inset-0 -z-10 rounded-md bg-sidebar-accent shadow-xs ring-1 ring-sidebar-border/60"
      layoutId={`sidebar-active-pill-${isMobile ? "mobile" : "desktop"}`}
      transition={spring}
    />
  );
};

const isHrefActive = (pathname: string, href: string) =>
  href !== "#" && (pathname === href || pathname.startsWith(`${href}/`));

const NavMenuItem = ({
  item,
  pathname,
  onNavigate,
}: {
  item: AppShell01NavItem;
  pathname: string;
  onNavigate: () => void;
}) => {
  const Icon = item.icon;
  const isActive = isHrefActive(pathname, item.href);
  const handleClick = useCallback(() => onNavigate(), [onNavigate]);

  if (!item.children || item.children.length === 0) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          className={buttonMotion}
          isActive={isActive}
          render={<Link onClick={handleClick} to={item.href} />}
        >
          {isActive ? <ActivePill /> : null}
          {Icon ? <Icon className="size-4" /> : null}
          <span>{item.label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  const branchActive = item.children.some((child) =>
    isHrefActive(pathname, child.href)
  );

  return (
    <Collapsible
      className="group/collapsible"
      defaultOpen={item.defaultOpen ?? branchActive}
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton className={buttonMotion} isActive={branchActive} />
        }
      >
        {branchActive ? <ActivePill /> : null}
        {Icon ? <Icon className="size-4" /> : null}
        <span>{item.label}</span>
        <ChevronRight className="ml-auto size-4 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <SidebarMenuSub>
          {item.children.map((child, index) => (
            <ChildMenuItem
              index={index}
              item={child}
              key={child.href}
              onNavigate={handleClick}
              pathname={pathname}
            />
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
};

const ChildMenuItem = ({
  index,
  item,
  pathname,
  onNavigate,
}: {
  index: number;
  item: AppShell01NavItem;
  pathname: string;
  onNavigate: () => void;
}) => {
  const isActive = isHrefActive(pathname, item.href);
  const style = { animationDelay: `${index * 40}ms` };

  return (
    <SidebarMenuSubItem
      className="fade-in-0 slide-in-from-left-2 animate-in fill-mode-both duration-300 motion-reduce:animate-none"
      style={style}
    >
      <SidebarMenuSubButton
        className={buttonMotion}
        isActive={isActive}
        render={<Link onClick={onNavigate} to={item.href} />}
      >
        {isActive ? <ActivePill /> : null}
        <span>{item.label}</span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
};

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const NavUser = ({ user }: { user: AppShell01User }) => {
  const initials = initialsOf(user.name);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                aria-label={`Conta de ${user.name}`}
                className="transition-[width,height,padding,background-color,transform] duration-200 ease-out active:scale-[0.98] data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground motion-reduce:transition-none"
                size="lg"
              />
            }
          >
            <Avatar className="size-8 rounded-lg">
              {user.avatarUrl ? (
                <AvatarImage alt={user.name} src={user.avatarUrl} />
              ) : null}
              <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              {user.email ? (
                <span className="truncate text-muted-foreground text-xs">
                  {user.email}
                </span>
              ) : null}
            </div>
            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="min-w-56 rounded-lg duration-200"
            side="bottom"
            sideOffset={6}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="size-8 rounded-lg">
                  {user.avatarUrl ? (
                    <AvatarImage alt={user.name} src={user.avatarUrl} />
                  ) : null}
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  {user.email ? (
                    <span className="truncate text-muted-foreground text-xs">
                      {user.email}
                    </span>
                  ) : null}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <User className="mr-2 size-4" />
              Conta
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <LogOut className="mr-2 size-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const SidebarBrand = ({ brand }: { brand: BrandLogo01Sources }) => {
  const { isMobile, setOpenMobile, state } = useSidebar();
  const handleCloseMobile = useCallback(() => {
    setOpenMobile(false);
  }, [setOpenMobile]);

  return (
    <SidebarHeader className="flex-row items-center justify-between gap-2">
      <BrandLogo01 brand={brand} compact={state === "collapsed"} />
      {isMobile ? (
        <Button
          aria-label="Fechar menu"
          onClick={handleCloseMobile}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </SidebarHeader>
  );
};

const AppSidebar = ({
  brand,
  navGroups,
  user,
}: {
  brand: BrandLogo01Sources;
  navGroups: readonly AppShell01NavGroup[];
  user?: AppShell01User;
}) => {
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const handleNavigate = useCallback(() => {
    if (isMobile) {
      setOpenMobile(false);
    }
  }, [isMobile, setOpenMobile]);

  return (
    <Sidebar>
      <SidebarBrand brand={brand} />
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="min-h-0 flex-1">
          {navGroups.map((group, groupIndex) => {
            const groupStyle = { animationDelay: `${groupIndex * 60}ms` };

            return (
              <SidebarGroup
                className="fade-in-0 slide-in-from-left-2 animate-in fill-mode-both duration-500 motion-reduce:animate-none"
                key={group.title}
                style={groupStyle}
              >
                <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <NavMenuItem
                        item={item}
                        key={item.href}
                        onNavigate={handleNavigate}
                        pathname={pathname}
                      />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          })}
        </ScrollArea>
      </SidebarContent>
      {user ? (
        <SidebarFooter>
          <NavUser user={user} />
        </SidebarFooter>
      ) : null}
      <SidebarRail />
    </Sidebar>
  );
};

interface TrailCrumb {
  href?: string;
  id: string;
  label: string;
}

const findTrail = (
  navGroups: readonly AppShell01NavGroup[],
  pathname: string
): readonly TrailCrumb[] => {
  for (const group of navGroups) {
    for (const item of group.items) {
      const child = item.children?.find((entry) =>
        isHrefActive(pathname, entry.href)
      );
      if (child) {
        return [
          { id: `group:${group.title}`, label: group.title },
          { href: item.href, id: `item:${item.href}`, label: item.label },
          {
            href: child.href,
            id: `item:${child.href}`,
            label: child.label,
          },
        ];
      }

      if (isHrefActive(pathname, item.href)) {
        return [
          { id: `group:${group.title}`, label: group.title },
          { href: item.href, id: `item:${item.href}`, label: item.label },
        ];
      }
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

const AppBreadcrumb = ({
  brand,
  navGroups,
}: {
  brand: BrandLogo01Sources;
  navGroups: readonly AppShell01NavGroup[];
}) => {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const trail = findTrail(navGroups, pathname);

  if (trail.length === 0) {
    return <span className="font-semibold text-foreground">{brand.alt}</span>;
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
};

/**
 * Shell de aplicação com sidebar colapsável, drawer mobile, header com
 * breadcrumb e área de conteúdo. Recebe navegação e marca por props; os dados
 * ficam na config de cada app.
 */
export function AppShell01({
  brand,
  children,
  className,
  headerActions,
  navGroups,
  user,
}: AppShell01Props) {
  return (
    <MotionConfig reducedMotion="user">
      <SidebarProvider className={cn(className)}>
        <SkipLink />
        <AppSidebar brand={brand} navGroups={navGroups} user={user} />
        <div className="flex min-w-0 flex-1 flex-col bg-background">
          <header className="flex h-16 shrink-0 items-center gap-2 border-border/60 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              className="mx-2 hidden md:block"
              orientation="vertical"
            />
            <div className="md:hidden">
              <BrandLogo01 brand={brand} compact />
            </div>
            <div className="hidden md:block">
              <AppBreadcrumb brand={brand} navGroups={navGroups} />
            </div>
            <div className="ml-auto flex items-center gap-2">
              {headerActions}
            </div>
          </header>
          <main
            className="fade-in-0 flex flex-1 animate-in flex-col fill-mode-both p-4 duration-300 motion-reduce:animate-none sm:p-6"
            id="main-content"
            tabIndex={-1}
          >
            {children}
          </main>
        </div>
      </SidebarProvider>
    </MotionConfig>
  );
}
