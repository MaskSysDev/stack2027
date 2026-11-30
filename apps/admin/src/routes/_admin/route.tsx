import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { WebFooter01 } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import { AppHeader01 } from "@stack2027/ui/components/layouts/header/app-header-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { AppSidebar01 } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { appShell01Data, footer01Data } from "@/config/site";
import { mockAdminUser } from "@/data/session";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

/** Layout pathless do painel: shell + sidebar, header e conteúdo da rota. */
function AdminLayout() {
  return (
    <AppShell01
      footer={<WebFooter01 {...footer01Data} />}
      header={
        <AppHeader01
          actions={<ThemeToggle label="Alternar tema" />}
          brand={appShell01Data.brand}
          navGroups={appShell01Data.navGroups}
        />
      }
      sidebar={
        <AppSidebar01
          brand={appShell01Data.brand}
          navGroups={appShell01Data.navGroups}
          user={mockAdminUser}
        />
      }
    >
      <Outlet />
    </AppShell01>
  );
}
