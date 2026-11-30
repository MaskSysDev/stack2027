import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { WebFooter01 } from "@stack2027/ui/components/layouts/footer/web-footer-01";
import { WebHeader01 } from "@stack2027/ui/components/layouts/header/web-header-01";
import { MobileNav01 } from "@stack2027/ui/components/layouts/navbar/inc/mobile-nav-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { buttonVariants } from "@stack2027/ui/components/ui/button";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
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
          {...header01Data}
          actions={
            <>
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={authActions01Data.loginHref}
              >
                {authActions01Data.loginLabel}
              </Link>
              <Link
                className={buttonVariants()}
                to={authActions01Data.registerHref}
              >
                <UserPlus aria-hidden="true" className="size-3.5 sm:hidden" />
                <span className="sr-only sm:not-sr-only">
                  {authActions01Data.registerLabel}
                </span>
              </Link>
              <ThemeToggle />
              {header01Data.navLinks.length > 0 ? (
                <MobileNav01 links={header01Data.navLinks} />
              ) : null}
            </>
          }
        />
      }
    >
      <Outlet />
    </AppShell01>
  );
}
