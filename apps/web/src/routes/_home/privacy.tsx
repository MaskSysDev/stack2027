import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PagePlaceholder
      description="A política de privacidade será publicada aqui."
      title="Privacidade"
    />
  );
}
