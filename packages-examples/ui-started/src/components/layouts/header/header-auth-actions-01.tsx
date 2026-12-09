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
  /** Exibe o rótulo do cadastro por extenso em qualquer largura (ex.: rodapé mobile). */
  showLabels?: boolean;
}

/** Ações de conta do header público — apenas links, sem integração de auth. */
export function HeaderAuthActions01({
  loginHref = "/login",
  loginLabel = "Entrar",
  registerHref = "/register",
  registerLabel = "Criar conta",
  showLabels = false,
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
        <UserPlus
          aria-hidden="true"
          className={showLabels ? "size-3.5" : "size-3.5 sm:hidden"}
        />
        <span className={showLabels ? undefined : "sr-only sm:not-sr-only"}>
          {registerLabel}
        </span>
      </Link>
    </nav>
  );
}
