import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/contact")({
  component: ContactPage,
});

function ContactPage() {
  return (
    <PagePlaceholder
      description="Os canais de contato do AdminSys serão adicionados aqui."
      title="Contato"
    />
  );
}
