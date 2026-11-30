import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { Button } from "@stack2027/ui/components/ui/button";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";

export interface AdminHeader01Props {
  /** Ações extras à direita. */
  actions?: ReactNode;
  /** Callback do botão que abre a sidebar no mobile. */
  onMenuClick?: () => void;
  /** Título exibido na barra de topo. */
  title?: string;
}

/** Barra de topo do painel administrativo. */
export function AdminHeader01({
  actions,
  onMenuClick,
  title = "Dashboard",
}: AdminHeader01Props) {
  return (
    <header className="flex h-16 w-full items-center justify-between border-border/60 border-b bg-background px-4 sm:px-6">
      <div className="flex items-center gap-2">
        {onMenuClick ? (
          <Button
            aria-label="Abrir menu de navegação"
            className="md:hidden"
            onClick={onMenuClick}
            size="icon"
            type="button"
            variant="outline"
          >
            <Menu aria-hidden="true" className="size-4" />
          </Button>
        ) : null}
        <h1 className="font-semibold text-foreground text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {actions}
        <ThemeToggle ariaLabel="Alternar tema" />
      </div>
    </header>
  );
}
