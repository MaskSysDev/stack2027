import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";

export interface MainNav01Props {
  /** Classes extras para o `<nav>`. */
  className?: string;
  /** Links exibidos na navegação desktop. */
  links?: readonly NavbarLink[];
}

/** Navegação desktop do site público. */
export function MainNav01({ className, links = [] }: MainNav01Props) {
  if (links.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Navegação principal"
      className={cn("hidden items-center gap-6 md:flex", className)}
    >
      {links.map((link) => (
        <Link
          activeProps={{ className: "font-medium text-foreground" }}
          className="text-muted-foreground text-sm transition-colors hover:text-foreground"
          key={link.href}
          to={link.href}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
