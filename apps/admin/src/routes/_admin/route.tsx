import { AdminHeader01 } from "@stack2027/ui/components/layouts/header/admin-header-01";
import { AdminShell01 } from "@stack2027/ui/components/layouts/shell/admin-shell-01";
import { AdminSidebar01 } from "@stack2027/ui/components/layouts/sidebar/admin-sidebar-01";
import {
  createFileRoute,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { mockAdminUser } from "@/data/session";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

/** Títulos do cabeçalho por rota do painel. */
const PAGE_TITLES: Readonly<Record<string, string>> = {
  "/dashboard": "Dashboard",
  "/users": "Usuários",
};

/** Layout pathless do painel: a rota monta os slots e controla o menu. */
function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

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
    <AdminShell01
      header={
        <AdminHeader01
          onMenuClick={handleOpenMobile}
          title={PAGE_TITLES[pathname] ?? siteConfig.appName}
        />
      }
      sidebar={
        <>
          <div className="hidden md:flex">
            <AdminSidebar01
              appName={siteConfig.appName}
              collapsed={collapsed}
              onCollapse={handleCollapse}
              user={mockAdminUser}
            />
          </div>

          {mobileOpen ? (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <button
                aria-label="Fechar menu"
                className="absolute inset-0 bg-black/50"
                onClick={handleCloseMobile}
                type="button"
              />
              <div className="relative z-10 flex h-full">
                <AdminSidebar01
                  appName={siteConfig.appName}
                  collapsed={false}
                  collapseLabel="Fechar menu"
                  onCollapse={handleCloseMobile}
                  onNavigate={handleCloseMobile}
                  user={mockAdminUser}
                />
              </div>
            </div>
          ) : null}
        </>
      }
    >
      <Outlet />
    </AdminShell01>
  );
}
