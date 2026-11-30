import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { Button } from "@stack2027/ui/components/ui/button";
import { Menu } from "lucide-react";

export interface AdminHeaderProps {
  /** Callback do botão que abre a sidebar no mobile. */
  onMenuClick?: () => void;
  /** Título da página exibido na barra de topo. */
  title?: string;
}

/** Barra de topo do painel administrativo (AdminSys). */
export function AdminHeader({
  onMenuClick,
  title = "Dashboard",
}: AdminHeaderProps) {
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

      {/* Ações à direita */}
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
