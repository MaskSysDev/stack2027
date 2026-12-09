import { cn } from "@stack2027/ui/lib/utils";
import type { ReactNode } from "react";

export interface PageHeader01Props {
  /** Ações exibidas à direita a partir de `sm`. */
  actions?: ReactNode;
  /** Classes extras aplicadas ao `<header>`. */
  className?: string;
  /** Texto de apoio abaixo do título. */
  description?: string;
  /** Título principal da página. */
  title: string;
}

/**
 * Cabeçalho padrão de página do painel: título, descrição opcional e ações.
 * Deve ser usado dentro do conteúdo entregue pelo `AppShell01` com sidebar,
 * que já aplica largura máxima e padding.
 */
export function PageHeader01({
  actions,
  className,
  description,
  title,
}: PageHeader01Props) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="space-y-1">
        <h1 className="font-semibold text-2xl">{title}</h1>
        {description ? (
          <p className="text-muted-foreground text-sm">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
