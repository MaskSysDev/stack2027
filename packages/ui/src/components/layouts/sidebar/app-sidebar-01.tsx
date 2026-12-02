import type { BrandLogo01Sources } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import { Button } from "@stack2027/ui/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@stack2027/ui/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stack2027/ui/components/ui/dropdown-menu";
import { ScrollArea } from "@stack2027/ui/components/ui/scroll-area";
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
  SidebarRail,
  useSidebar,
} from "@stack2027/ui/components/ui/sidebar";
import {
  isHrefActive,
  isNavigableHref,
} from "@stack2027/ui/lib/is-href-active";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronsUpDown,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentType,
  type SVGProps,
  useCallback,
  useEffect,
  useState,
} from "react";

/** Item de navegação da sidebar. */
export interface AppSidebar01NavItem {
  /** Subitens exibidos em um menu colapsável. */
  children?: readonly AppSidebar01NavItem[];
  /** Aberto por padrão quando tem subitens. */
  defaultOpen?: boolean;
  /** Rota de destino (opcional em itens que apenas agrupam subitens). */
  href?: string;
  /** Ícone exibido antes do rótulo. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Texto exibido no menu. */
  label: string;
}

/** Grupo de navegação da sidebar. */
export interface AppSidebar01NavGroup {
  items: readonly AppSidebar01NavItem[];
  title: string;
}

/** Usuário exibido no rodapé da sidebar. */
export interface AppSidebar01User {
  avatarUrl?: string;
  email?: string;
  name: string;
}

export interface AppSidebar01Props {
  /** Caminhos da marca (SVGs por tema). */
  brand: BrandLogo01Sources;
  /** Navegação da sidebar. */
  navGroups: readonly AppSidebar01NavGroup[];
  /** Usuário do rodapé; omitido esconde o bloco. */
  user?: AppSidebar01User;
}

const spring = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

/** Press feedback e a pílula ativa desenhada por `ActivePill`. */
const buttonMotion =
  "text-muted-foreground relative isolate overflow-visible transition-[width,height,padding,background-color,color,transform] duration-200 ease-out group-data-[collapsible=icon]:overflow-hidden active:scale-[0.98] data-active:bg-transparent data-active:hover:bg-sidebar-accent/60 motion-reduce:transition-none motion-reduce:active:scale-100";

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

const NavMenuItem = ({
  item,
  pathname,
  onNavigate,
}: {
  item: AppSidebar01NavItem;
  pathname: string;
  onNavigate: () => void;
}) => {
  const Icon = item.icon;
  const isActive = isHrefActive(pathname, item.href);
  const handleClick = useCallback(() => onNavigate(), [onNavigate]);

  if (!item.children || item.children.length === 0) {
    if (!isNavigableHref(item.href)) {
      return (
        <SidebarMenuItem>
          <SidebarMenuButton className={buttonMotion} disabled>
            {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
            <span>{item.label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    }

    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          className={buttonMotion}
          isActive={isActive}
          render={<Link onClick={handleClick} to={item.href} />}
        >
          {isActive ? <ActivePill /> : null}
          {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
          <span>{item.label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <NavMenuBranch
      item={item}
      navItems={item.children}
      onNavigate={handleClick}
      pathname={pathname}
    />
  );
};

const NavMenuBranch = ({
  item,
  navItems,
  pathname,
  onNavigate,
}: {
  item: AppSidebar01NavItem;
  navItems: readonly AppSidebar01NavItem[];
  pathname: string;
  onNavigate: () => void;
}) => {
  const Icon = item.icon;
  const selfActive = isHrefActive(pathname, item.href);
  const hasActiveChild = navItems.some((child) =>
    isHrefActive(pathname, child.href)
  );
  const branchActive = selfActive || hasActiveChild;
  const [open, setOpen] = useState(item.defaultOpen ?? branchActive);

  useEffect(() => {
    if (branchActive) {
      setOpen(true);
    }
  }, [branchActive]);

  return (
    <Collapsible
      className="group/collapsible"
      onOpenChange={setOpen}
      open={open}
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton className={buttonMotion} isActive={branchActive} />
        }
      >
        {selfActive && !hasActiveChild ? <ActivePill /> : null}
        {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
        <span>{item.label}</span>
        <ChevronLeft
          aria-hidden="true"
          className="ml-auto size-4 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-open/collapsible:-rotate-90 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <SidebarMenuSub>
          {navItems.map((child, index) => (
            <ChildMenuItem
              index={index}
              item={child}
              key={`${child.label}:${child.href ?? ""}`}
              onNavigate={onNavigate}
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
  item: AppSidebar01NavItem;
  pathname: string;
  onNavigate: () => void;
}) => {
  const isActive = isHrefActive(pathname, item.href);
  const style = { animationDelay: `${index * 40}ms` };
  const targetHref = isNavigableHref(item.href) ? item.href : undefined;

  return (
    <SidebarMenuSubItem
      className="fade-in-0 slide-in-from-left-2 animate-in fill-mode-both duration-300 motion-reduce:animate-none"
      style={style}
    >
      {targetHref ? (
        <SidebarMenuSubButton
          className={buttonMotion}
          isActive={isActive}
          render={<Link onClick={onNavigate} to={targetHref} />}
        >
          {isActive ? <ActivePill /> : null}
          <span>{item.label}</span>
        </SidebarMenuSubButton>
      ) : (
        <SidebarMenuSubButton
          aria-disabled="true"
          className={buttonMotion}
          render={<span />}
        >
          <span>{item.label}</span>
        </SidebarMenuSubButton>
      )}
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

const NavUser = ({ user }: { user: AppSidebar01User }) => {
  const { isMobile } = useSidebar();
  const initials = initialsOf(user.name);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                size="lg"
              >
                <Avatar className="size-8 rounded-lg">
                  <AvatarImage alt={user.name} src={user.avatarUrl} />
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-muted-foreground text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  {user.email ? (
                    <span className="truncate text-xs">{user.email}</span>
                  ) : null}
                </div>
                <ChevronsUpDown
                  aria-hidden="true"
                  className="ml-auto size-4 text-muted-foreground"
                />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent
            align="end"
            className="w-(--anchor-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="size-8 rounded-lg">
                    <AvatarImage alt={user.name} src={user.avatarUrl} />
                    <AvatarFallback className="rounded-lg">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    {user.email ? (
                      <span className="truncate text-xs">{user.email}</span>
                    ) : null}
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <BadgeCheck />
                Conta
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings />
                Configurações
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const SidebarHeaderBrand = ({ brand }: { brand: BrandLogo01Sources }) => {
  const { isMobile, setOpenMobile, state } = useSidebar();
  const handleCloseMobile = useCallback(() => {
    setOpenMobile(false);
  }, [setOpenMobile]);

  return (
    <SidebarHeader className="h-(--app-header-height) flex-row items-center justify-between gap-2 pl-4 group-data-[collapsible=icon]:pl-2 dark:bg-primary">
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

/**
 * Sidebar do painel com grupos colapsáveis, marca e usuário. Precisa estar
 * dentro de um `SidebarProvider` (o `AppShell01` monta o provider quando
 * recebe esta sidebar no slot).
 */
export function AppSidebar01({ brand, navGroups, user }: AppSidebar01Props) {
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
      <SidebarHeaderBrand brand={brand} />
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
                        key={`${item.label}:${item.href ?? ""}`}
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
}
