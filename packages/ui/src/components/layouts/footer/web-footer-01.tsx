import { Container } from "@stack2027/ui/components/layouts/container";
import { Link } from "@tanstack/react-router";

/** Link externo exibido no rodapé (abrirá em nova aba). */
export interface WebFooterSocialLink {
  href: string;
  label: string;
}

export interface WebFooter01Props {
  /** Links internos do rodapé. */
  links?: readonly { href: string; label: string }[];
  /** Nome exibido no copyright. */
  siteName?: string;
  /** Links externos/redes sociais. */
  socialLinks?: readonly WebFooterSocialLink[];
  /** Ano do copyright. Padrão: ano atual. */
  year?: number;
}

/** Rodapé simples do site público. */
export function WebFooter01({
  links = [],
  siteName = "SiteSys",
  socialLinks = [],
  year = new Date().getFullYear(),
}: WebFooter01Props) {
  return (
    <footer className="w-full border-border/60 border-t bg-background text-muted-foreground">
      <Container
        className="flex flex-col items-center justify-between gap-3 py-6 sm:flex-row"
        size="2xl"
      >
        <p className="text-center text-sm sm:text-left">
          &copy; {year}{" "}
          <span className="font-semibold text-foreground">{siteName}</span>.
          Todos os direitos reservados.
        </p>

        {links.length > 0 || socialLinks.length > 0 ? (
          <nav
            aria-label="Navegação do rodapé"
            className="flex flex-wrap items-center justify-center gap-4 sm:justify-end"
          >
            {links.map((link) => (
              <Link
                className="text-sm transition-colors hover:text-foreground"
                key={link.href}
                to={link.href}
              >
                {link.label}
              </Link>
            ))}
            {socialLinks.map((link) => (
              <a
                className="text-sm transition-colors hover:text-foreground"
                href={link.href}
                key={link.href}
                rel="noopener"
                target="_blank"
              >
                {link.label}
              </a>
            ))}
          </nav>
        ) : null}
      </Container>
    </footer>
  );
}
