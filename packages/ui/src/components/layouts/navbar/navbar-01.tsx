import { Container } from "@stack2027/ui/components/layouts/container";
import type { ThreeSlotLayout01Props } from "@stack2027/ui/components/layouts/three-slot-layout-01";
import { ThreeSlotLayout01 } from "@stack2027/ui/components/layouts/three-slot-layout-01";
import { cn } from "@stack2027/ui/lib/utils";
import type { ComponentType, SVGProps } from "react";

/** Link de navegação usado pelos componentes de navbar. */
export interface NavbarLink {
  /** Texto de apoio exibido no submenu rico. */
  description?: string;
  /** Rota do link (opcional em itens que apenas agrupam `items`). */
  href?: string;
  /** Ícone exibido no submenu rico e no menu mobile. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Subitens exibidos em menu suspenso no desktop e agrupados no mobile. */
  items?: readonly NavbarLink[];
  label: string;
}

export interface Navbar01Props
  extends Omit<ThreeSlotLayout01Props, "className"> {
  /** Classes extras aplicadas ao container. */
  className?: string;
  /** Restringe a barra ao `Container` central. Padrão: `true`. */
  contained?: boolean;
}

/**
 * Navbar de slots: a rota decide o que vai em cada posição. Com `contained`,
 * aplica o `Container` central; sem ele, a barra ocupa a largura do pai.
 */
export function Navbar01({
  className,
  contained = true,
  ...slots
}: Navbar01Props) {
  if (!contained) {
    return <ThreeSlotLayout01 className={cn("w-full", className)} {...slots} />;
  }

  return (
    <Container className={cn("w-full", className)} size="2xl">
      <ThreeSlotLayout01 {...slots} />
    </Container>
  );
}
