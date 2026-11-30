import { AdminShell } from "@stack2027/ui/components/layouts/admin-shell";
import {
  createFileRoute,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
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

/** Layout pathless das áreas autenticadas do AdminSys. */
function AdminLayout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <AdminShell
      headerProps={{ title: PAGE_TITLES[pathname] ?? siteConfig.appName }}
      sidebarProps={{ appName: siteConfig.appName, user: mockAdminUser }}
    >
      <Outlet />
    </AdminShell>
  );
}
