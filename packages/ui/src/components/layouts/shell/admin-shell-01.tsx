import { SkipLink } from "@stack2027/ui/components/layouts/skip-link";
import type { ReactNode } from "react";

export interface AdminShell01Props {
  /** Conteúdo principal da página. */
  children: ReactNode;
  /** Header montado pela rota (ex.: `<AdminHeader01 />`). */
  header?: ReactNode;
  /** Sidebar montada pela rota, incluindo drawer mobile. */
  sidebar?: ReactNode;
}

/** Shell do painel: slots de sidebar, header e conteúdo. */
export function AdminShell01({ children, header, sidebar }: AdminShell01Props) {
  return (
    <div className="flex h-screen overflow-hidden bg-muted/40 dark:bg-background">
      <SkipLink />
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {header}
        <main
          className="flex-1 overflow-y-auto p-4 sm:p-6"
          id="main-content"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
