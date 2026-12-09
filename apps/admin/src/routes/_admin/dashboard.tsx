import { hasPermission } from "@stack2027/contracts/rbac";
import { AdminStatCard } from "@stack2027/ui/components/blocks/admin-stat-card";
import { PageHeader01 } from "@stack2027/ui/components/blocks/page-header-01";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/dashboard")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(
      context.trpc.dashboard.summary.queryOptions()
    ),
  component: DashboardPage,
});

/** Indicadores reais das tarefas pessoais e, quando autorizado, do sistema. */
function DashboardPage() {
  const { actor, trpc } = Route.useRouteContext();
  const { data: summary } = useSuspenseQuery(
    trpc.dashboard.summary.queryOptions()
  );
  const canReadGlobal = hasPermission(actor.role, {
    dashboard: ["read-global"],
  });

  return (
    <section className="space-y-6">
      <PageHeader01
        description="Acompanhe o andamento das tarefas."
        title="Visão geral"
      />

      <section aria-labelledby="personal-task-metrics">
        <h2 className="mb-3 text-lg font-semibold" id="personal-task-metrics">
          Minhas tarefas
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AdminStatCard
            hint="Tarefas não arquivadas"
            label="Total"
            value={summary.personal.total}
          />
          <AdminStatCard
            hint="A fazer ou em andamento"
            label="Pendentes"
            value={summary.personal.pending}
          />
          <AdminStatCard
            hint="Concluídas"
            label="Concluídas"
            value={summary.personal.completed}
          />
        </div>
      </section>

      {canReadGlobal && summary.global ? (
        <section aria-labelledby="global-task-metrics">
          <h2 className="mb-3 text-lg font-semibold" id="global-task-metrics">
            Tarefas do sistema
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AdminStatCard
              hint="Inclui tarefas arquivadas"
              label="Total"
              value={summary.global.total}
            />
            <AdminStatCard
              hint="A fazer ou em andamento"
              label="Pendentes"
              value={summary.global.pending}
            />
            <AdminStatCard
              hint="Concluídas"
              label="Concluídas"
              value={summary.global.completed}
            />
          </div>
        </section>
      ) : null}
    </section>
  );
}
