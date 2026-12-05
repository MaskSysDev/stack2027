import { HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

export interface RootDocumentProps {
  /** Árvore da aplicação (`ThemeProvider` + `Outlet`). */
  children: ReactNode;
  /** Código de idioma do documento (ex.: `pt-BR`). */
  language: string;
}

/**
 * Documento HTML compartilhado pelos roots: `<html>`, `HeadContent` e
 * `Scripts`. O app só informa o idioma e o conteúdo.
 */
export function RootDocument({ children, language }: RootDocumentProps) {
  return (
    <html lang={language} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
