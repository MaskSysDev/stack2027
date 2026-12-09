import type { ReactNode } from "react";

/** Cartão de indicador do dashboard. `value` ausente é exibido como placeholder. */
export interface AdminStatCardProps {
  hint?: string;
  icon?: ReactNode;
  label: string;
  trend?: string;
  value?: string | number;
}

export function AdminStatCard({
  hint,
  icon,
  label,
  trend,
  value,
}: AdminStatCardProps) {
  const displayValue = value === undefined || value === "" ? "—" : value;

  return (
    <article className="border-border/60 bg-card rounded-xl border p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
        {icon ? (
          <span aria-hidden="true" className="text-xl leading-none">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{displayValue}</p>
      {trend ? (
        <p className="text-primary mt-2 text-xs font-medium">{trend}</p>
      ) : null}
      {hint ? (
        <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
      ) : null}
    </article>
  );
}
