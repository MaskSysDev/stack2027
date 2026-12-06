import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { WebFooter01 } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import { HeaderAuthActions01 } from "@stack2027/ui/components/layouts/header/header-auth-actions-01";
import { WebHeader01 } from "@stack2027/ui/components/layouts/header/web-header-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { authActions01Data, footer01Data, header01Data } from "@/config/site";

export const Route = createFileRoute("/_home")({
  component: HomeLayout,
});

/** Layout pathless das páginas públicas: shell sem sidebar, com header e footer. */
function HomeLayout() {
  return (
    <AppShell01
      footer={<WebFooter01 {...footer01Data} />}
      header={
        <WebHeader01
          navPosition="end"
          {...header01Data}
          actions={
            <>
              <HeaderAuthActions01
                className="hidden md:flex"
                {...authActions01Data}
              />
              <ThemeToggle variant="ghost" />
            </>
          }
          mobileFooter={
            <HeaderAuthActions01
              className="flex-col [&>a]:w-full [&>a]:justify-center"
              showLabels
              {...authActions01Data}
            />
          }
        />
      }
    >
      <Outlet />
    </AppShell01>
  );
}
