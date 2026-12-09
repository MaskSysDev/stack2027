import { cn } from "@stack2027/ui/lib/utils";
import type { ReactNode } from "react";

export interface HeaderBar01Props {
  /** Conteúdo do header (normalmente um `Navbar01`). */
  children: ReactNode;
  /** Classes extras aplicadas ao `<header>`. */
  className?: string;
  /** Fixa no topo com fundo translúcido. Padrão: `false`. */
  sticky?: boolean;
}

/**
 * Chrome compartilhado dos headers: altura fixa por token, borda inferior e,
 * opcionalmente, comportamento sticky com fundo translúcido. O conteúdo (slots
 * de navegação e ações) fica por conta de quem compõe.
 */
export function HeaderBar01({
  children,
  className,
  sticky = false,
}: HeaderBar01Props) {
  return (
    <header
      className={cn(
        "border-border/60 flex h-(--app-header-height) w-full shrink-0 items-center border-b",
        sticky &&
          "bg-background/95 supports-backdrop-filter:bg-background/50 sticky top-0 z-50 backdrop-blur-sm",
        className
      )}
    >
      {children}
    </header>
  );
}
