import type { NavbarLink } from "@stack2027/ui/components/layouts/navbar/navbar-01";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";

export interface MainNav01Props {
  /** Classes extras para o `<nav>`. */
  className?: string;
  /** Links exibidos na navegação desktop. */
  links?: readonly NavbarLink[];
  navPosition?: "start" | "left" | "center" | "right" | "end";
}

/** Navegação desktop do site público. */
export function MainNav01({
  className,
  links = [],
  navPosition = "start",
}: MainNav01Props) {
  if (links.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Navegação principal"
      className={cn(
        "w-full items-center justify-start",
        {
          "justify-start": navPosition === "start" || navPosition === "left",
          "justify-center": navPosition === "center",
          "justify-end": navPosition === "end" || navPosition === "right",
        },
        className
      )}
    >
      <div className="relative flex max-w-max flex-1 items-center justify-center">
        <ul className="group flex flex-1 list-none items-center justify-center gap-0">
          {links.map((link) => (
            <Link
              activeProps={{ className: "font-medium text-foreground" }}
              className="flex items-center gap-2 in-data-[slot=navigation-menu-content]:rounded-md rounded-lg p-2 text-sm outline-none transition-all hover:bg-muted focus:bg-muted focus-visible:outline-1 focus-visible:ring-3 focus-visible:ring-ring/50 data-active:bg-muted/50 data-active:focus:bg-muted data-active:hover:bg-muted [&_svg:not([class*='size-'])]:size-4"
              key={link.href}
              to={link.href}
            >
              {link.label}
            </Link>
          ))}
        </ul>
      </div>
    </nav>
  );
}
