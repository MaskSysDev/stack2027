import { ActivityFeed } from "@stack2027/ui/components/blocks/activity-feed";
import { AdminStatCard } from "@stack2027/ui/components/blocks/admin-stat-card";
import { PageHeader01 } from "@stack2027/ui/components/blocks/page-header-01";
import { StatList } from "@stack2027/ui/components/blocks/stat-list";
import { createFileRoute } from "@tanstack/react-router";
import {
  dashboardActivity,
  dashboardMetrics,
  dashboardSummary,
} from "@/data/dashboard";

export const Route = createFileRoute("/_admin/dashboard")({
  // Dados estáticos da fase atual: loader só tipa o contrato que a API
  // vai cumprir depois, sem servidor nem cache remoto.
  loader: () => ({
    activity: dashboardActivity,
    metrics: dashboardMetrics,
    summary: dashboardSummary,
  }),
  staleTime: Number.POSITIVE_INFINITY,
  component: DashboardPage,
});

/** Visão geral com indicadores, atividades e resumo do período. */
function DashboardPage() {
  const { activity, metrics, summary } = Route.useLoaderData();

  return (
    <section className="space-y-6">
      <PageHeader01
        description="Indicadores de exemplo. Os valores virão da API quando integrada."
        title="Visão geral"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <AdminStatCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityFeed items={activity} />
        </div>
        <StatList items={summary} title="Resumo do mês" />
      </div>
    </section>
  );
}
