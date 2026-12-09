import type { ActivityFeedItem } from "@stack2027/ui/components/blocks/activity-feed";
import type { AdminStatCardProps } from "@stack2027/ui/components/blocks/admin-stat-card";
import type { StatListItem } from "@stack2027/ui/components/blocks/stat-list";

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
    trend: "+12 nesta semana",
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

/** Feed de atividades do painel. Vazio exibe o estado vazio do bloco. */
export const dashboardActivity: ActivityFeedItem[] = [
  {
    description: "Ana Souza entrou no workspace.",
    id: "user-approved",
    timestamp: "há 12 min",
    title: "Novo usuário aprovado",
  },
  {
    description: "Exportação do relatório mensal concluída.",
    id: "report-generated",
    timestamp: "há 2 h",
    title: "Relatório mensal gerado",
  },
  {
    description: "O workspace migrou para o plano Pro.",
    id: "plan-updated",
    timestamp: "ontem",
    title: "Plano atualizado",
  },
];

/** Indicadores secundários do resumo. Ausentes exibem `—`. */
export const dashboardSummary: StatListItem[] = [
  {
    hint: "Disponível após integração com a API",
    label: "Receita mensal",
  },
  {
    hint: "Disponível após integração com a API",
    label: "Taxa de conversão",
  },
  {
    hint: "Dados de exemplo",
    label: "Tempo médio de sessão",
    value: "6 min 40 s",
  },
  { label: "Churn" },
];
