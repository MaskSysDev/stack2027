import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { AppHeader01 } from "@stack2027/ui/components/layouts/header/app-header-01";
import { AppShell01 } from "@stack2027/ui/components/layouts/shell/app-shell-01";
import { AppSidebar01 } from "@stack2027/ui/components/layouts/sidebar/app-sidebar-01";
import {
  UserMenu01,
  userMenu01DefaultItems,
} from "@stack2027/ui/components/layouts/user-menu-01";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import { Button } from "@stack2027/ui/components/ui/button";
import { getUserInitials } from "@stack2027/ui/lib/user-initials";
import {
  createFileRoute,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { toast } from "sonner";
import { appShell01Data } from "@/config/site";
import { authClient } from "@/lib/auth-client";
import { sanitizeRedirect } from "@/lib/redirect";
import { getSession } from "@/server/functions/session";

export const Route = createFileRoute("/_admin")({
  beforeLoad: async ({ location }) => {
    const session = await getSession();
    if (!session || session.user.banned) {
      throw redirect({
        to: "/login",
        search: { redirect: sanitizeRedirect(location.href) },
      });
    }

    return {
      actor: {
        banned: session.user.banned,
        emailVerified: session.user.emailVerified,
        id: session.user.id,
        role: session.user.role,
      },
      session,
    };
  },
  component: AdminLayout,
});

/** Layout pathless do painel: shell + sidebar, header e conteúdo da rota. */
function AdminLayout() {
  const { actor, queryClient, session } = Route.useRouteContext();
  const router = useRouter();
  const canManageUsers = actor.role === "admin" || actor.role === "superadmin";
  const navGroups = appShell01Data.navGroups.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !("href" in item) || item.href !== "/users" || canManageUsers
    ),
  }));
  const menuItems = userMenu01DefaultItems.map((item) => {
    if (item.label === "Sair") {
      return { ...item, onSelect: handleSignOut };
    }

    return item;
  });
  const menuUser = {
    avatarUrl: session.user.image ?? undefined,
    email: session.user.email,
    name: session.user.name,
  };

  async function handleSignOut() {
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error("Não foi possível encerrar a sessão. Tente novamente.");
        return;
      }

      queryClient.clear();
      await router.invalidate();
      await router.navigate({ to: "/login" });
    } catch {
      toast.error("Não foi possível encerrar a sessão. Tente novamente.");
    }
  }

  return (
    <AppShell01
      header={
        <AppHeader01
          actions={
            <>
              <ThemeToggle variant="ghost" />
              <UserMenu01
                align="end"
                contentClassName="w-60"
                items={menuItems}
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
                        alt={menuUser.name}
                        src={menuUser.avatarUrl}
                      />
                      <AvatarFallback>
                        {getUserInitials(menuUser.name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                }
                user={menuUser}
              />
            </>
          }
          brand={appShell01Data.brand}
          navGroups={navGroups}
        />
      }
      sidebar={
        <AppSidebar01
          brand={appShell01Data.brand}
          navGroups={navGroups}
          user={menuUser}
          userMenuItems={menuItems}
        />
      }
    >
      <Outlet />
    </AppShell01>
  );
}
