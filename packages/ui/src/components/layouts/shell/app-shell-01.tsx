import { SkipLink } from "@stack2027/ui/components/layouts/skip-link";
import {
  SidebarInset,
  SidebarProvider,
} from "@stack2027/ui/components/ui/sidebar";
import { cn } from "@stack2027/ui/lib/utils";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export interface AppShell01Props {
  /** Conteúdo principal da rota. */
  children: ReactNode;
  /** Classes extras no contêiner raiz. */
  className?: string;
  /** Rodapé montado pela rota (ex.: `<WebFooter01 />`). */
  footer?: ReactNode;
  /** Header montado pela rota (ex.: `<AppHeader01 />` ou `<WebHeader01 />`). */
  header?: ReactNode;
  /**
   * Sidebar montada pela rota (ex.: `<AppSidebar01 />`). Quando presente, o
   * shell cria o `SidebarProvider`, o drawer mobile e o atalho Ctrl+B.
   */
  sidebar?: ReactNode;
}

/**
 * Shell de aplicação com slots opcionais. Com `sidebar`, monta o
 * `SidebarProvider` e a coluna de conteúdo ao lado. Sem `sidebar`, vira um
 * shell público com header, conteúdo e footer — útil para rotas externas do
 * mesmo app.
 */
export function AppShell01({
  children,
  className,
  footer,
  header,
  sidebar,
}: AppShell01Props) {
  if (!sidebar) {
    return (
      <div
        className={cn(
          "flex min-h-svh w-full flex-col bg-background",
          className
        )}
      >
        <SkipLink />
        {header}
        <main
          className="relative flex w-full flex-1 flex-col bg-muted dark:bg-background"
          id="main-content"
          tabIndex={-1}
        >
          <div className="mx-auto flex w-full flex-1 flex-col">{children}</div>
        </main>
        {footer}
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="never">
      <SidebarProvider className={cn(className)}>
        <SkipLink />
        {sidebar}
        <SidebarInset
          className="bg-muted dark:bg-background"
          id="main-content"
          tabIndex={-1}
        >
          {header}
          <div className="fade-in-0 mx-auto flex w-full max-w-(--app-wrapper-max-width) flex-1 animate-in flex-col fill-mode-both p-4 duration-300 motion-reduce:animate-none sm:p-6">
            {children}
          </div>
          {footer}
        </SidebarInset>
      </SidebarProvider>
    </MotionConfig>
  );
}
