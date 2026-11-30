import { Container } from "@stack2027/ui/components/layouts/container";
import { Button, buttonVariants } from "@stack2027/ui/components/ui/button";
import { cn } from "@stack2027/ui/lib/utils";
import { Link } from "@tanstack/react-router";

/** Ação do hero: com `href` vira link; sem `href`, usa `onClick`. */
export interface HeroAction {
  href?: string;
  label: string;
  onClick?: () => void;
}

export interface Hero01Props {
  /** Selo superior. Use `null` para ocultar. */
  badge?: string | null;
  description?: string;
  headline?: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
}

function HeroActionButton({
  action,
  variant = "default",
}: {
  action: HeroAction;
  variant?: "default" | "outline";
}) {
  if (action.href) {
    return (
      <Link
        className={cn(buttonVariants({ size: "lg", variant }), "h-11 px-6")}
        to={action.href}
      >
        {action.label}
      </Link>
    );
  }

  return (
    <Button
      className="h-11 px-6"
      onClick={action.onClick}
      size="lg"
      type="button"
      variant={variant}
    >
      {action.label}
    </Button>
  );
}

/** Bloco de apresentação da home, com placeholders para dados ausentes. */
export function Hero01({
  badge,
  description,
  headline,
  primaryAction,
  secondaryAction,
}: Hero01Props) {
  return (
    <section
      className="flex flex-1 flex-col items-center justify-center gap-8 py-20 text-center"
      id="hero-01"
    >
      <Container className="flex flex-col items-center gap-8" size="2xl">
        {badge === null ? null : (
          <span className="inline-flex items-center rounded-full border border-border/60 bg-muted px-3 py-1 font-medium text-muted-foreground text-xs">
            {badge?.trim() || "Em desenvolvimento"}
          </span>
        )}

        <div className="max-w-2xl space-y-4">
          <h1 className="font-bold text-4xl tracking-tight sm:text-6xl">
            {headline?.trim() || "Bem-vindo"}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {description?.trim() || "Descrição em breve."}
          </p>
        </div>

        {primaryAction || secondaryAction ? (
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            {primaryAction ? <HeroActionButton action={primaryAction} /> : null}
            {secondaryAction ? (
              <HeroActionButton action={secondaryAction} variant="outline" />
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
