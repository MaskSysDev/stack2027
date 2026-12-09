import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/tasks")({
  component: TasksPage,
});

function TasksPage() {
  return (
    <PagePlaceholder
      description="A gestão de tarefas será implementada na Fase 7."
      title="Tarefas"
    />
  );
}
