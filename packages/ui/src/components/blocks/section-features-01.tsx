import { Container } from "@stack2027/ui/components/layouts/container";
import type { ComponentType, SVGProps } from "react";

/** Ícone de marca renderizado como componente SVG. */
export type SectionFeatureIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface SectionFeature01Item {
  description?: string;
  icon?: SectionFeatureIcon;
  title: string;
}

export interface SectionFeatures01Props {
  description?: string;
  features?: readonly SectionFeature01Item[];
  title?: string;
}

/** Seção de features da home, props-driven com suporte a ícones de marca. */
export function SectionFeatures01({
  description,
  features = [],
  title,
}: SectionFeatures01Props) {
  return (
    <section className="bg-accent/20 py-20 md:py-32" id="features-01">
      <Container size="2xl">
        {title || description ? (
          <div className="mx-auto mb-16 max-w-2xl text-center">
            {title ? (
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="text-muted-foreground mt-3 leading-relaxed">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        {features.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className="border-border/60 bg-card rounded-xl border p-6 shadow-sm"
                  key={feature.title}
                >
                  {Icon ? (
                    <div
                      aria-hidden="true"
                      className="bg-primary/10 text-primary mb-4 inline-flex size-10 items-center justify-center rounded-lg"
                    >
                      <Icon className="size-5" />
                    </div>
                  ) : null}
                  <h3 className="text-foreground font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {feature.description?.trim() || "Descrição em breve."}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <p
            className="text-muted-foreground text-center text-sm"
            role="status"
          >
            Nenhuma funcionalidade para exibir.
          </p>
        )}
      </Container>
    </section>
  );
}
