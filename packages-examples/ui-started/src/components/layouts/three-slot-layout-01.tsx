import { cn } from "@stack2027/ui/lib/utils";
import type { ReactNode } from "react";

export interface ThreeSlotLayout01Props {
  /** Conteúdo central; ocupa todo o espaço restante entre as laterais. */
  center?: ReactNode;
  /** Alinhamento do conteúdo dentro do slot central. Padrão: `center`. */
  centerAlign?: "start" | "center" | "end";
  /** Classes extras no grid. */
  className?: string;
  /** Conteúdo à esquerda, com largura de conteúdo. */
  left?: ReactNode;
  /** Conteúdo à direita, com largura de conteúdo. */
  right?: ReactNode;
}

const centerAlignClassName = {
  center: "justify-center",
  end: "justify-end",
  start: "justify-start",
} as const;

/**
 * Barra de três slots: laterais com largura de conteúdo e centro flexível.
 * Os três wrappers existem sempre, então left/right ficam ancorados mesmo sem
 * conteúdo nos outros slots. O `centerAlign` posiciona o conteúdo central.
 */
export function ThreeSlotLayout01({
  center,
  centerAlign = "center",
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
      <div
        className={cn(
          "flex min-w-0 items-center gap-2",
          centerAlignClassName[centerAlign]
        )}
      >
        {center}
      </div>
      <div className="flex items-center justify-end gap-2">{right}</div>
    </div>
  );
}
