import { Link } from "@tanstack/react-router";

/** Representa um link exibido no rodapé do site. */
export interface SiteFootLink {
  href: string;
  label: string;
}

export interface SiteFooterProps {
  /** Links exibidos no rodapé. */
  links?: readonly SiteFootLink[];
  /** Nome do site exibido no copyright. */
  siteName?: string;
  /** Ano exibido no copyright. Padrão: ano atual. */
  year?: number;
}

/** Rodapé simples do site público (SiteSys). */
export function SiteFooter({
  links = [],
  siteName = "SiteSys",
  year = new Date().getFullYear(),
}: SiteFooterProps) {
  return (
    <footer className="w-full border-border/60 border-t bg-background text-muted-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
        {/* Copyright */}
        <p className="text-center text-sm sm:text-left">
          &copy; {year}{" "}
          <span className="font-semibold text-foreground">{siteName}</span>.
          Todos os direitos reservados.
        </p>

        {/* Links opcionais */}
        {links.length > 0 && (
          <nav className="flex flex-wrap items-center justify-center gap-4 sm:justify-end">
            {links.map((link) => (
              <Link
                className="text-sm transition-colors hover:text-foreground"
                key={link.href}
                to={link.href}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
