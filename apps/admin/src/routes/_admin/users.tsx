import { PageHeader01 } from "@stack2027/ui/components/blocks/page-header-01";
import { UserTable } from "@stack2027/ui/components/blocks/user-table";
import { Button } from "@stack2027/ui/components/ui/button";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { mockUsers } from "@/data/users";

export const Route = createFileRoute("/_admin/users")({
  beforeLoad: ({ context }) => {
    if (context.actor.role !== "admin" && context.actor.role !== "superadmin") {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: UsersPage,
});

/** Gestão de usuários com tabela props-driven e dados estáticos. */
function UsersPage() {
  return (
    <section className="space-y-6">
      <PageHeader01
        actions={
          <Button disabled type="button">
            Novo usuário
          </Button>
        }
        description="Gestão de usuários com dados estáticos de exemplo."
        title="Usuários"
      />

      <div className="border-border/60 bg-card rounded-xl border p-4 shadow-sm">
        <UserTable users={mockUsers} />
      </div>
    </section>
  );
}
