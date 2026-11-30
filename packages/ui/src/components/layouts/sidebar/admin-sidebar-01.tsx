import type { BrandLogo01Props } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { BrandLogo01 } from "@stack2027/ui/components/layouts/brand/brand-logo-01";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { type ReactNode, useCallback } from "react";

/** Item de menu da sidebar do admin. */
export interface AdminSidebarNavItem {
  href: string;
  icon?: ReactNode;
  label: string;
}

/** Usuário exibido no rodapé da sidebar. */
export interface AdminSidebarUser {
  avatarUrl?: string;
  email?: string;
  name?: string;
}

export interface AdminSidebar01Props {
  /** Nome do aplicativo exibido no topo. */
  appName?: string;
  /** Marca exibida no topo; substitui o texto quando informada. */
  brand?: BrandLogo01Props["brand"];
  /** Controla se a sidebar está colapsada. */
  collapsed?: boolean;
  /** Rótulo acessível do botão de colapso/fechamento. */
  collapseLabel?: string;
  /** Itens de menu exibidos. */
  navItems?: readonly AdminSidebarNavItem[];
  /** Callback do botão de colapso/fechamento. */
  onCollapse?: () => void;
  /** Callback ao navegar (fecha o drawer mobile). */
  onNavigate?: () => void;
  /** Dados do usuário do rodapé. */
  user?: AdminSidebarUser;
}

/** Itens padrão do painel. Substituídos por `navItems` quando fornecidos. */
const DEFAULT_NAV_ITEMS: readonly AdminSidebarNavItem[] = [
  {
    href: "/dashboard",
    icon: <LayoutDashboard className="size-4" />,
    label: "Dashboard",
  },
  { href: "/users", icon: <Users className="size-4" />, label: "Usuários" },
];

/** Sidebar colapsável do painel administrativo. */
export function AdminSidebar01({
  appName = "AdminSys",
  brand,
  collapseLabel,
  collapsed = false,
  navItems = DEFAULT_NAV_ITEMS,
  onCollapse,
  onNavigate,
  user,
}: AdminSidebar01Props) {
  const handleCollapse = useCallback(() => {
    onCollapse?.();
  }, [onCollapse]);

  let brandContent: ReactNode = null;
  if (brand) {
    brandContent = <BrandLogo01 brand={brand} compact={collapsed} />;
  } else if (!collapsed) {
    brandContent = (
      <span className="font-semibold text-foreground text-lg tracking-tight">
        {appName}
      </span>
    );
  }

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-border/60 border-r bg-background transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-border/60 border-b px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {brandContent}

        <button
          aria-label={
            collapseLabel ??
            (collapsed ? "Expandir sidebar" : "Colapsar sidebar")
          }
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={handleCollapse}
          type="button"
        >
          {collapsed ? (
            <ChevronRight aria-hidden="true" className="size-4" />
          ) : (
            <ChevronLeft aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>

      <nav
        aria-label="Navegação do painel"
        className="flex flex-1 flex-col gap-1 overflow-y-auto p-2"
      >
        {navItems.map((item) => (
          <Link
            activeProps={{
              className: "bg-primary/10 font-medium text-primary",
            }}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground text-sm",
              "transition-colors hover:bg-muted hover:text-foreground",
              collapsed && "justify-center px-2"
            )}
            key={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            to={item.href}
          >
            {item.icon ? <span className="shrink-0">{item.icon}</span> : null}
            {collapsed ? null : <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      {user ? (
        <div
          className={cn(
            "flex items-center gap-3 border-border/60 border-t p-3",
            collapsed && "justify-center"
          )}
        >
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-foreground text-xs uppercase"
            title={user.name ?? "Usuário"}
          >
            {user.avatarUrl ? (
              <img
                alt={user.name ?? "Avatar"}
                className="size-8 rounded-full object-cover"
                height={32}
                src={user.avatarUrl}
                width={32}
              />
            ) : (
              (user.name?.[0] ?? "U")
            )}
          </div>

          {collapsed ? null : (
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-foreground text-sm">
                {user.name ?? "Usuário"}
              </p>
              {user.email ? (
                <p className="truncate text-muted-foreground text-xs">
                  {user.email}
                </p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </aside>
  );
}
