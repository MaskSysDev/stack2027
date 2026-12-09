import { Container } from "@stack2027/ui/components/layouts/container";
import type { ThreeSlotLayout01Props } from "@stack2027/ui/components/layouts/three-slot-layout-01";
import { ThreeSlotLayout01 } from "@stack2027/ui/components/layouts/three-slot-layout-01";
import type { NavItem } from "@stack2027/ui/lib/nav";
import { cn } from "@stack2027/ui/lib/utils";

/** Link de navegação usado pelos componentes de navbar. */
export type NavbarLink = NavItem;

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
