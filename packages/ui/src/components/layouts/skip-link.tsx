export interface SkipLinkProps {
  /** Id do elemento de destino. Padrão: `#main-content`. */
  href?: string;
  /** Texto exibido quando o link recebe foco. */
  label?: string;
}

/** Link invisible até receber foco, para pular direto ao conteúdo principal. */
export function SkipLink({
  href = "#main-content",
  label = "Pular para o conteúdo",
}: SkipLinkProps) {
  return (
    <a
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:font-medium focus:text-foreground focus:text-sm focus:shadow-md focus:outline-2 focus:outline-ring"
      href={href}
    >
      {label}
    </a>
  );
}
