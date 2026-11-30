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
    <article className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-muted-foreground text-sm">{label}</p>
        {icon ? (
          <span aria-hidden="true" className="text-xl leading-none">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-semibold text-2xl tabular-nums">{displayValue}</p>
      {trend ? (
        <p className="mt-2 font-medium text-primary text-xs">{trend}</p>
      ) : null}
      {hint ? (
        <p className="mt-1 text-muted-foreground text-xs">{hint}</p>
      ) : null}
    </article>
  );
}
