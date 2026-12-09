import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@stack2027/ui/components/ui/empty";
import { cn } from "@stack2027/ui/lib/utils";
import type { ComponentType, ReactNode, SVGProps } from "react";

export interface PagePlaceholderProps {
  /** Ações exibidas abaixo da descrição (botões, links). */
  actions?: ReactNode;
  /** Badge exibido acima do título; ignorado quando `code` é informado. */
  badge?: string;
  /** Classes extras no contêiner raiz. */
  className?: string;
  /** Código de destaque (ex.: "404"); substitui o badge por tipografia grande. */
  code?: string;
  /** Texto de apoio abaixo do título. */
  description?: string;
  /** Ícone exibido acima do título quando não há `code`. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Título principal da página. */
  title?: string;
}

/** Página de estado: placeholder, 404 ou erro, com ações opcionais. */
export function PagePlaceholder({
  actions,
  badge = "Em breve",
  className,
  code,
  description = "Esta página ainda está sendo preparada.",
  icon: Icon,
  title = "Página em breve",
}: PagePlaceholderProps) {
  return (
    <section
      className={cn(
        "flex w-full flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6",
        className
      )}
    >
      <Empty className="border-0 p-0">
        <EmptyHeader className="max-w-xl gap-3">
          {code ? (
            <>
              <h1 className="sr-only">{title}</h1>
              <EmptyTitle
                aria-hidden="true"
                className="mask-b-from-20% mask-b-to-80% text-7xl font-extrabold tracking-tight sm:text-9xl"
              >
                {code}
              </EmptyTitle>
              <EmptyTitle className="-mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                {title}
              </EmptyTitle>
            </>
          ) : (
            <>
              {Icon ? (
                <EmptyMedia variant="icon">
                  <Icon aria-hidden="true" />
                </EmptyMedia>
              ) : null}
              {badge ? (
                <span className="border-border/60 bg-muted text-muted-foreground inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium">
                  {badge}
                </span>
              ) : null}
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            </>
          )}
          {description ? (
            <EmptyDescription
              className={cn(
                "text-muted-foreground leading-relaxed",
                code ? "text-foreground/80 max-w-md text-base" : "max-w-xl"
              )}
            >
              {description}
            </EmptyDescription>
          ) : null}
        </EmptyHeader>
        {actions ? <EmptyContent>{actions}</EmptyContent> : null}
      </Empty>
    </section>
  );
}
