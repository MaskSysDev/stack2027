import { AdminHeader01 } from "@stack2027/ui/components/layouts/header/admin-header-01";
import { AdminShell01 } from "@stack2027/ui/components/layouts/shell/admin-shell-01";
import { AdminSidebar01 } from "@stack2027/ui/components/layouts/sidebar/admin-sidebar-01";
import {
  createFileRoute,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { brand01Data, siteConfig } from "@/config/site";
import { mockAdminUser } from "@/data/session";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

/** Títulos do cabeçalho por rota do painel. */
const PAGE_TITLES: Readonly<Record<string, string>> = {
  "/dashboard": "Dashboard",
  "/users": "Usuários",
};

const FOCUSABLE_ELEMENTS_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Mantém o foco dentro do drawer enquanto ele estiver aberto. */
function trapDrawerFocus(container: HTMLElement | null, event: KeyboardEvent) {
  if (event.key !== "Tab") {
    return;
  }

  const focusableElements = container
    ? Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENTS_SELECTOR)
      )
    : [];
  if (focusableElements.length === 0) {
    return;
  }

  const [firstElement] = focusableElements;
  const lastElement = focusableElements.at(-1);
  if (!(firstElement && lastElement)) {
    return;
  }

  const { activeElement } = document;
  if (
    event.shiftKey &&
    (activeElement === container || activeElement === firstElement)
  ) {
    event.preventDefault();
    lastElement.focus();
    return;
  }

  if (!event.shiftKey && activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

/** Layout pathless do painel: a rota monta os slots e controla o menu. */
function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLElement | null>(null);
  const mobileDialogRef = useRef<HTMLDivElement | null>(null);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const handleCollapse = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const handleOpenMobile = useCallback(() => {
    menuTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setMobileOpen(true);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
    menuTriggerRef.current?.focus();
    menuTriggerRef.current = null;
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    mobileDialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseMobile();
        return;
      }

      trapDrawerFocus(mobileDialogRef.current, event);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCloseMobile, mobileOpen]);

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
              brand={brand01Data}
              collapsed={collapsed}
              onCollapse={handleCollapse}
              user={mockAdminUser}
            />
          </div>

          {mobileOpen ? (
            <div
              aria-label="Menu de navegação"
              aria-modal="true"
              className="fixed inset-0 z-50 flex md:hidden"
              ref={mobileDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <button
                aria-label="Fechar menu"
                className="absolute inset-0 bg-black/50"
                onClick={handleCloseMobile}
                type="button"
              />
              <div className="relative z-10 flex h-full">
                <AdminSidebar01
                  appName={siteConfig.appName}
                  brand={brand01Data}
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
