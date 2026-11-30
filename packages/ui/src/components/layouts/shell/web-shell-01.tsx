import { SkipLink } from "@stack2027/ui/components/layouts/skip-link";
import type { ReactNode } from "react";

export interface WebShell01Props {
  /** Conteúdo principal da página. */
  children: ReactNode;
  /** Rodapé montado pela rota (ex.: `<WebFooter01 />`). */
  footer?: ReactNode;
  /** Header montado pela rota (ex.: `<WebHeader01 />`). */
  header?: ReactNode;
}

/** Shell do site público: apenas slots de header, conteúdo e footer. */
export function WebShell01({ children, footer, header }: WebShell01Props) {
  return (
    <div className="flex min-h-svh w-full bg-background">
      <SkipLink />
      <main
        className="relative flex w-full flex-1 flex-col bg-muted dark:bg-background"
        id="main-content"
        tabIndex={-1}
      >
        {header}
        <div className="mx-auto flex w-full flex-1 flex-col">{children}</div>
        {footer}
      </main>
    </div>
  );
}
