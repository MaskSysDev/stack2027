import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_home/register")({
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <PagePlaceholder
      description="O cadastro de usuários será implementado quando a autenticação for integrada."
      title="Criar conta"
    />
  );
}
