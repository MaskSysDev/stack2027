import type { AdminStatCardProps } from "@stack2027/ui/components/blocks/admin-stat-card";

/** Indicadores estáticos do dashboard. Valores ausentes viram placeholder. */
export const dashboardMetrics: AdminStatCardProps[] = [
  {
    hint: "Dados de exemplo",
    icon: "👥",
    label: "Usuários ativos",
    trend: "+4,2% vs. mês anterior",
    value: 1280,
  },
  {
    hint: "Dados de exemplo",
    icon: "📈",
    label: "Novos cadastros",
    trend: "+12 this week",
    value: 64,
  },
  {
    hint: "Dados de exemplo",
    icon: "🔐",
    label: "Sessões hoje",
    trend: "Estável",
    value: 312,
  },
  {
    hint: "Aguardando integração com a API",
    icon: "💳",
    label: "Ticket médio",
  },
];
