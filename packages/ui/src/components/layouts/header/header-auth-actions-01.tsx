import { buttonVariants } from "@stack2027/ui/components/ui/button";
import { Link } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";

export interface HeaderAuthActions01Props {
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
}: HeaderAuthActions01Props) {
  return (
    <nav
      aria-label="Ações de conta"
      className="flex items-center gap-1 sm:gap-2"
    >
      <Link
        className={buttonVariants({ size: "sm", variant: "outline" })}
        to={loginHref}
      >
        {loginLabel}
      </Link>
      <Link className={buttonVariants({ size: "sm" })} to={registerHref}>
        <UserPlus aria-hidden="true" className="size-3.5 sm:hidden" />
        <span className="sr-only sm:not-sr-only">{registerLabel}</span>
      </Link>
    </nav>
  );
}
