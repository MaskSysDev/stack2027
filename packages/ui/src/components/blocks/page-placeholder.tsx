export interface PagePlaceholderProps {
  description?: string;
  title?: string;
}

/** Página simples usada enquanto o conteúdo definitivo não é implementado. */
export function PagePlaceholder({
  description = "Esta página ainda está sendo preparada.",
  title = "Página em breve",
}: PagePlaceholderProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6">
      <span className="inline-flex items-center rounded-full border border-border/60 bg-muted px-3 py-1 font-medium text-muted-foreground text-xs">
        Em breve
      </span>
      <div className="max-w-xl space-y-3">
        <h1 className="font-bold text-3xl tracking-tight">{title}</h1>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </section>
  );
}
