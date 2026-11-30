import { AdminStatCard } from "@stack2027/ui/components/blocks/admin-stat-card";
import { createFileRoute } from "@tanstack/react-router";
import { dashboardMetrics } from "@/data/dashboard";

export const Route = createFileRoute("/_admin/dashboard")({
  component: DashboardPage,
});

/** Dashboard com indicadores props-driven e estado vazio. */
function DashboardPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h2 className="font-semibold text-2xl">Visão geral</h2>
        <p className="text-muted-foreground text-sm">
          Indicadores de exemplo. Os valores virão da API quando integrada.
        </p>
      </header>

      {dashboardMetrics.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardMetrics.map((metric) => (
            <AdminStatCard key={metric.label} {...metric} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm" role="status">
          Nenhum indicador disponível.
        </p>
      )}

      <section className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
        <h3 className="font-semibold text-foreground">Atividade recente</h3>
        <p className="mt-2 text-muted-foreground text-sm" role="status">
          O histórico de atividades será exibido aqui quando houver dados.
        </p>
      </section>
    </section>
  );
}
