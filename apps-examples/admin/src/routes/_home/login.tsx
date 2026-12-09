import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/login")({
  component: LoginPage,
});

function LoginPage() {
  return (
    <PagePlaceholder
      description="O formulário de acesso será implementado quando a autenticação for integrada."
      title="Entrar"
    />
  );
}
