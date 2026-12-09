/** Entrada do feed de atividades. */
export interface ActivityFeedItem {
  description?: string;
  id: string;
  timestamp?: string;
  title: string;
}

export interface ActivityFeedProps {
  /** Mensagem exibida quando não há entradas. */
  emptyMessage?: string;
  items: readonly ActivityFeedItem[];
  title?: string;
}

/** Lista de atividades recentes com estado vazio. */
export function ActivityFeed({
  emptyMessage = "Nenhuma atividade registrada.",
  items,
  title = "Atividade recente",
}: ActivityFeedProps) {
  return (
    <section className="border-border/60 bg-card rounded-xl border p-5 shadow-sm">
      <h2 className="text-foreground font-semibold">{title}</h2>

      {items.length > 0 ? (
        <ol className="mt-4 space-y-4">
          {items.map((item) => (
            <li className="flex gap-3" key={item.id}>
              <span
                aria-hidden="true"
                className="bg-primary mt-1.5 size-2 shrink-0 rounded-full"
              />
              <div className="min-w-0">
                <p className="text-foreground text-sm font-medium">
                  {item.title}
                </p>
                {item.description ? (
                  <p className="text-muted-foreground mt-0.5 text-sm">
                    {item.description}
                  </p>
                ) : null}
                {item.timestamp ? (
                  <span className="text-muted-foreground mt-1 block text-xs">
                    {item.timestamp}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground mt-4 text-sm" role="status">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
