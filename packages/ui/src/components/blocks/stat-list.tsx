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
    <section className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
      <h2 className="font-semibold text-foreground">{title}</h2>

      {items.length > 0 ? (
        <dl className="mt-4 space-y-3">
          {items.map((item) => (
            <div
              className="flex items-baseline justify-between gap-3 border-border/60 border-b pb-3 last:border-b-0 last:pb-0"
              key={item.label}
            >
              <dt className="min-w-0">
                <span className="text-muted-foreground text-sm">
                  {item.label}
                </span>
                {item.hint ? (
                  <span className="mt-0.5 block text-muted-foreground text-xs">
                    {item.hint}
                  </span>
                ) : null}
              </dt>
              <dd className="font-medium text-foreground text-sm tabular-nums">
                {item.value === undefined || item.value === ""
                  ? "—"
                  : item.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-4 text-muted-foreground text-sm" role="status">
          Nenhum indicador disponível.
        </p>
      )}
    </section>
  );
}
