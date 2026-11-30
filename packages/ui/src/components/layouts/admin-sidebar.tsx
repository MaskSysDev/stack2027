import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { type ReactNode, useCallback } from "react";

/** Representa um item de menu na sidebar do admin. */
export interface AdminNavItem {
  href: string;
  icon?: ReactNode;
  label: string;
}

/** Dados do usuário exibido no rodapé da sidebar. */
export interface AdminSidebarUser {
  avatarUrl?: string;
  email?: string;
  name?: string;
}

export interface AdminSidebarProps {
  /** Nome do aplicativo exibido no topo. */
  appName?: string;
  /** Controla se a sidebar está colapsada. */
  collapsed?: boolean;
  /** Rótulo acessível do botão de colapso/fechamento. */
  collapseLabel?: string;
  /** Itens de menu da sidebar. */
  navItems?: readonly AdminNavItem[];
  /** Callback ao clicar no botão de colapso. */
  onCollapse?: () => void;
  /** Callback ao navegar por um item (usado para fechar o drawer mobile). */
  onNavigate?: () => void;
  /** Dados do usuário exibido no rodapé da sidebar. */
  user?: AdminSidebarUser;
}

/** Itens de menu padrão quando nenhum for fornecido. */
const DEFAULT_NAV_ITEMS: AdminNavItem[] = [
  {
    href: "/dashboard",
    icon: <LayoutDashboard className="size-4" />,
    label: "Dashboard",
  },
  { href: "/users", icon: <Users className="size-4" />, label: "Usuários" },
];

/** Sidebar colapsável do painel administrativo (AdminSys). */
export function AdminSidebar({
  appName = "AdminSys",
  collapseLabel,
  collapsed = false,
  navItems = DEFAULT_NAV_ITEMS,
  onCollapse,
  onNavigate,
  user,
}: AdminSidebarProps) {
  const handleCollapse = useCallback(() => {
    onCollapse?.();
  }, [onCollapse]);

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-border/60 border-r bg-background transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Cabeçalho da sidebar com nome do app */}
      <div
        className={cn(
          "flex h-16 items-center border-border/60 border-b px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {collapsed ? null : (
          <span className="font-semibold text-foreground text-lg tracking-tight">
            {appName}
          </span>
        )}

        {/* Botão de colapso */}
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

      {/* Itens de navegação */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {navItems.map((item) => (
          <Link
            activeProps={{
              className: "bg-primary/10 text-primary font-medium",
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

      {/* Usuário no rodapé */}
      {user ? (
        <div
          className={cn(
            "flex items-center gap-3 border-border/60 border-t p-3",
            collapsed && "justify-center"
          )}
        >
          {/* Avatar */}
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
