import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { cn } from "@stack2027/ui/lib/utils";

export interface NavMenuLink01Props {
  /** Classes extras no contêiner. */
  className?: string;
  /** Variante reduzida, usada no menu mobile. */
  compact?: boolean;
  /** Item exibido. */
  link: NavbarLink;
}

/** Conteúdo de um submenu: ícone opcional, rótulo e descrição. */
export function NavMenuLink01({
  className,
  compact = false,
  link,
}: NavMenuLink01Props) {
  const Icon = link.icon;

  if (compact) {
    return (
      <span className={cn("flex min-w-0 items-start gap-2", className)}>
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
        ) : null}
        <span className="flex min-w-0 flex-col">
          <span className="text-sm">{link.label}</span>
          {link.description ? (
            <span className="line-clamp-2 text-muted-foreground text-xs">
              {link.description}
            </span>
          ) : null}
        </span>
      </span>
    );
  }

  return (
    <span className={cn("flex items-center gap-x-2", className)}>
      {Icon ? (
        <span className="flex aspect-square size-12 shrink-0 items-center justify-center rounded-md border bg-card shadow-sm">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col items-start justify-center">
        <span className="font-medium">{link.label}</span>
        {link.description ? (
          <span className="line-clamp-2 text-muted-foreground text-xs">
            {link.description}
          </span>
        ) : null}
      </span>
    </span>
  );
}
