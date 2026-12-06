import { PagePlaceholder } from "@stack2027/ui/components/blocks/page-placeholder";
import { Button, buttonVariants } from "@stack2027/ui/components/ui/button";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, House, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

export interface RouteNotFound01Props {
  /** Ações secundárias exibidas ao lado de “Ir para o início”. */
  actions?: ReactNode;
  /** Classes extras no contêiner raiz. */
  className?: string;
  /** Texto de apoio abaixo do título. */
  description?: string;
  /** Título principal da página. */
  title?: string;
}

/** Estado de 404 compartilhado, com ação padrão para o início. */
export function RouteNotFound01({
  actions,
  className = "min-h-svh bg-background",
  description = "A página que você tentou acessar não existe ou foi movida.",
  title = "Página não encontrada",
}: RouteNotFound01Props) {
  return (
    <PagePlaceholder
      actions={
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link className={buttonVariants()} to="/">
            <House aria-hidden="true" data-icon="inline-start" />
            Ir para o início
          </Link>
          {actions}
        </div>
      }
      className={className}
      code="404"
      description={description}
      title={title}
    />
  );
}

export interface RouteError01Props {
  /** Ações secundárias exibidas ao lado de “Tentar novamente”. */
  actions?: ReactNode;
  /** Classes extras no contêiner raiz. */
  className?: string;
  /** Texto padrão de apoio quando os detalhes técnicos estão ocultos. */
  description?: string;
  /** Erro recebido pelo boundary da rota. */
  error?: unknown;
  /** Reset do boundary; monta o botão “Tentar novamente”. */
  onReset?: () => void;
  /** Exibe `error.message` (use apenas em desenvolvimento). */
  showErrorDetails?: boolean;
  /** Título principal da página. */
  title?: string;
}

/** Estado de erro compartilhado, com reset e detalhes técnicos opcionais. */
export function RouteError01({
  actions,
  className = "min-h-svh bg-background",
  description = "Ocorreu um erro ao carregar esta página. Tente novamente.",
  error,
  onReset,
  showErrorDetails = false,
  title = "Algo deu errado",
}: RouteError01Props) {
  const details =
    showErrorDetails && error instanceof Error ? error.message : undefined;

  return (
    <PagePlaceholder
      actions={
        onReset || actions ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {onReset ? (
              <Button onClick={onReset} type="button">
                <RotateCcw aria-hidden="true" data-icon="inline-start" />
                Tentar novamente
              </Button>
            ) : null}
            {actions}
          </div>
        ) : undefined
      }
      badge="Erro inesperado"
      className={className}
      description={details ?? description}
      icon={AlertTriangle}
      title={title}
    />
  );
}
