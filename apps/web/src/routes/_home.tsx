import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { WebFooter01 } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import { WebHeader01 } from "@stack2027/ui/components/layouts/header/web-header-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { footer01Data, header01Data } from "@/config/site";

export const Route = createFileRoute("/_home")({
  component: HomeLayout,
});

/** Layout pathless das páginas públicas: shell com header e footer por slots. */
function HomeLayout() {
  return (
    <AppShell01
      footer={<WebFooter01 {...footer01Data} />}
      header={<WebHeader01 {...header01Data} actions={<ThemeToggle />} />}
    >
      <Outlet />
    </AppShell01>
  );
}
