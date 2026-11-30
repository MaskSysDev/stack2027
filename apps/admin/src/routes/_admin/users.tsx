import { UserTable } from "@stack2027/ui/components/blocks/user-table";
import { Button } from "@stack2027/ui/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { mockUsers } from "@/data/users";

export const Route = createFileRoute("/_admin/users")({
  component: UsersPage,
});

/** Gestão de usuários com tabela props-driven e dados estáticos. */
function UsersPage() {
  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-semibold text-2xl">Usuários</h2>
          <p className="text-muted-foreground text-sm">
            Gestão de usuários com dados estáticos de exemplo.
          </p>
        </div>
        <Button disabled type="button">
          Novo usuário
        </Button>
      </header>

      <div className="rounded-xl border border-border/60 bg-card p-4 shadow-sm">
        <UserTable users={mockUsers} />
      </div>
    </section>
  );
}
