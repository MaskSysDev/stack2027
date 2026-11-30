import { buttonVariants } from "@stack2027/ui/components/ui/button";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";

export interface HeaderAuthActions01Props {
  className?: string;
  /** Rota de login. */
  loginHref?: string;
  /** Rótulo do login. */
  loginLabel?: string;
  /** Rota de cadastro. */
  registerHref?: string;
  /** Rótulo do cadastro. */
  registerLabel?: string;
}

/** Ações de conta do header público — apenas links, sem integração de auth. */
export function HeaderAuthActions01({
  loginHref = "/login",
  loginLabel = "Entrar",
  registerHref = "/register",
  registerLabel = "Criar conta",
  className,
}: HeaderAuthActions01Props) {
  return (
    <nav
      aria-label="Ações de conta"
      className={cn("flex items-center gap-2", className)}
    >
      <Link className={buttonVariants({ variant: "outline" })} to={loginHref}>
        {loginLabel}
      </Link>
      <Link className={buttonVariants()} to={registerHref}>
        <UserPlus aria-hidden="true" className="size-3.5 sm:hidden" />
        <span className="sr-only sm:not-sr-only">{registerLabel}</span>
      </Link>
    </nav>
  );
}
