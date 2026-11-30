import type { AdminHeaderProps } from "@stack2027/ui/components/layouts/admin-header";
import { AdminHeader } from "@stack2027/ui/components/layouts/admin-header";
import type { AdminSidebarProps } from "@stack2027/ui/components/layouts/admin-sidebar";
import { AdminSidebar } from "@stack2027/ui/components/layouts/admin-sidebar";
import { type ReactNode, useCallback, useEffect, useState } from "react";

export interface AdminShellProps {
  /** Conteúdo principal da página. */
  children: ReactNode;
  /** Props do cabeçalho do admin. */
  headerProps?: AdminHeaderProps;
  /** Props da sidebar do admin. */
  sidebarProps?: Omit<AdminSidebarProps, "collapsed" | "onCollapse">;
}

/**
 * Shell do painel administrativo (AdminSys).
 * Sidebar colapsável no desktop e drawer no mobile, com AdminHeader e children.
 */
export function AdminShell({
  children,
  headerProps,
  sidebarProps,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCollapse = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const handleOpenMobile = useCallback(() => {
    setMobileOpen(true);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-muted/40 dark:bg-background">
      {/* Sidebar fixa no desktop */}
      <div className="hidden md:flex">
        <AdminSidebar
          {...sidebarProps}
          collapsed={collapsed}
          onCollapse={handleCollapse}
        />
      </div>

      {/* Drawer no mobile */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/50"
            onClick={handleCloseMobile}
            type="button"
          />
          <div className="relative z-10 flex h-full">
            <AdminSidebar
              {...sidebarProps}
              collapsed={false}
              collapseLabel="Fechar menu"
              onCollapse={handleCloseMobile}
              onNavigate={handleCloseMobile}
            />
          </div>
        </div>
      ) : null}

      {/* Conteúdo principal */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader {...headerProps} onMenuClick={handleOpenMobile} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
