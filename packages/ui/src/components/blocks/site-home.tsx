import { Button } from "@stack2027/ui/components/ui/button";
import type { ReactNode } from "react";

/** Ação exibida como botão na home. Sem callback, funciona como placeholder. */
export interface SiteHomeAction {
  label: string;
  onClick?: () => void;
}

/** Cartão de destaque da home. */
export interface SiteHomeFeature {
  description?: string;
  icon?: ReactNode;
  title: string;
}

export interface SiteHomeProps {
  /** Texto do selo superior. Use `null` para ocultar. */
  badge?: string | null;
  description?: string;
  features?: SiteHomeFeature[];
  headline?: string;
  primaryAction?: SiteHomeAction;
  secondaryAction?: SiteHomeAction;
  siteName?: string;
}

/** Home pública compartilhada entre SiteSys e AdminSys, com placeholders para dados ausentes. */
export function SiteHome({
  badge,
  description,
  features = [],
  headline,
  primaryAction,
  secondaryAction,
  siteName = "SiteSys",
}: SiteHomeProps) {
  const displayName = siteName.trim() || "SiteSys";
  const displayHeadline = headline?.trim() || `Bem-vindo ao ${displayName}`;
  const displayDescription = description?.trim() || "Descrição em breve.";

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-20 text-center sm:px-6">
      {badge === null ? null : (
        <span className="inline-flex items-center rounded-full border border-border/60 bg-muted px-3 py-1 font-medium text-muted-foreground text-xs">
          {badge?.trim() || "Em desenvolvimento"}
        </span>
      )}

      <div className="max-w-2xl space-y-4">
        <h1 className="font-bold text-4xl tracking-tight sm:text-6xl">
          {displayHeadline}
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {displayDescription}
        </p>
      </div>

      {primaryAction || secondaryAction ? (
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          {primaryAction ? (
            <Button
              className="h-11 px-6"
              onClick={primaryAction.onClick}
              type="button"
            >
              {primaryAction.label}
            </Button>
          ) : null}
          {secondaryAction ? (
            <Button
              className="h-11 px-6"
              onClick={secondaryAction.onClick}
              type="button"
              variant="outline"
            >
              {secondaryAction.label}
            </Button>
          ) : null}
        </div>
      ) : null}

      {features.length > 0 ? (
        <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <article
              className="rounded-xl border border-border/60 bg-card p-5 text-left shadow-sm"
              key={feature.title}
            >
              {feature.icon ? (
                <div aria-hidden="true" className="mb-3 text-2xl">
                  {feature.icon}
                </div>
              ) : null}
              <h2 className="mb-1 font-semibold text-foreground text-sm">
                {feature.title}
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {feature.description?.trim() || "Descrição em breve."}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
