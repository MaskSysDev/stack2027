import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <PagePlaceholder
      description="Os termos de uso serão publicados aqui."
      title="Termos"
    />
  );
}
