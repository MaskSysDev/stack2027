import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { AppHeader01 } from "@stack2027/ui/components/layouts/header/app-header-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { AppSidebar01 } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import { UserMenu01 } from "@stack2027/ui/components/layouts/user-menu-01";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import { Button } from "@stack2027/ui/components/ui/button";
import { getUserInitials } from "@stack2027/ui/lib/user-initials";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { appShell01Data } from "@/config/site";
import { mockAdminUser } from "@/data/session";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

/** Layout pathless do painel: shell + sidebar, header e conteúdo da rota. */
function AdminLayout() {
  return (
    <AppShell01
      header={
        <AppHeader01
          actions={
            <>
              <ThemeToggle label="Alternar tema" />
              <UserMenu01
                align="end"
                contentClassName="w-60"
                trigger={
                  <Button
                    aria-label="Abrir menu do usuário"
                    className="rounded-full"
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <Avatar className="size-8">
                      <AvatarImage
                        alt={mockAdminUser.name}
                        src={mockAdminUser.avatarUrl}
                      />
                      <AvatarFallback>
                        {getUserInitials(mockAdminUser.name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                }
                user={mockAdminUser}
              />
            </>
          }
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
