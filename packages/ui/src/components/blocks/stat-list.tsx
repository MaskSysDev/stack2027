/** Linha do resumo: valor ausente é exibido como placeholder. */
export interface StatListItem {
  hint?: string;
  label: string;
  value?: string | number;
}

export interface StatListProps {
  items: readonly StatListItem[];
  title?: string;
}

/** Lista de indicadores secundários com placeholder para dados ausentes. */
export function StatList({ items, title = "Resumo" }: StatListProps) {
  return (
    <section className="border-border/60 bg-card rounded-xl border p-5 shadow-sm">
      <h2 className="text-foreground font-semibold">{title}</h2>

      {items.length > 0 ? (
        <dl className="mt-4 space-y-3">
          {items.map((item) => (
            <div
              className="border-border/60 flex items-baseline justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0"
              key={item.label}
            >
              <dt className="min-w-0">
                <span className="text-muted-foreground text-sm">
                  {item.label}
                </span>
                {item.hint ? (
                  <span className="text-muted-foreground mt-0.5 block text-xs">
                    {item.hint}
                  </span>
                ) : null}
              </dt>
              <dd className="text-foreground text-sm font-medium tabular-nums">
                {item.value === undefined || item.value === ""
                  ? "—"
                  : item.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-muted-foreground mt-4 text-sm" role="status">
          Nenhum indicador disponível.
        </p>
      )}
    </section>
  );
}
