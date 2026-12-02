import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/about")({
  component: AboutPage,
});

function AboutPage() {
  return (
    <PagePlaceholder
      description="Aqui ficará a apresentação do AdminSys."
      title="Sobre"
    />
  );
}
