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
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, ChevronsUpDown, LogOut, User, X } from "lucide-react";
import { motion } from "motion/react";
import { type ComponentType, type SVGProps, useCallback } from "react";

/** Item de navegação da sidebar. */
export interface AppSidebar01NavItem {
  /** Subitens exibidos em um menu colapsável. */
  children?: readonly AppSidebar01NavItem[];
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
  item: AppSidebar01NavItem;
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
  item: AppSidebar01NavItem;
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

const NavUser = ({ user }: { user: AppSidebar01User }) => {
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
}
