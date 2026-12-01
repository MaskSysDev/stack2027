import { cn } from "@stack2027/ui/lib/utils";
import type { ReactNode } from "react";

export interface ThreeSlotLayout01Props {
  /** Conteúdo central; ocupa todo o espaço restante entre as laterais. */
  center?: ReactNode;
  /** Classes extras no grid. */
  className?: string;
  /** Conteúdo à esquerda, com largura de conteúdo. */
  left?: ReactNode;
  /** Conteúdo à direita, com largura de conteúdo. */
  right?: ReactNode;
}

/**
 * Barra de três slots: laterais com largura de conteúdo e centro flexível.
 * Os três wrappers existem sempre, então left/right ficam ancorados mesmo sem
 * conteúdo nos outros slots. O conteúdo central decide o próprio alinhamento.
 */
export function ThreeSlotLayout01({
  center,
  className,
  left,
  right,
}: ThreeSlotLayout01Props) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2",
        className
      )}
    >
      <div className="flex items-center justify-start gap-2">{left}</div>
      <div className="flex min-w-0 items-center justify-center gap-2">
        {center}
      </div>
      <div className="flex items-center justify-end gap-2">{right}</div>
    </div>
  );
}
