import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { appShell01Data } from "@/config/site";
import { mockAdminUser } from "@/data/session";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

/** Layout pathless do painel: shell + conteúdo da rota. */
function AdminLayout() {
  return (
    <AppShell01
      brand={appShell01Data.brand}
      headerActions={<ThemeToggle label="Alternar tema" />}
      navGroups={appShell01Data.navGroups}
      user={mockAdminUser}
    >
      <Outlet />
    </AppShell01>
  );
}
