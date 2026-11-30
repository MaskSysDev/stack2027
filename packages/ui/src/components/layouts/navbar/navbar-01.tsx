import { Container } from "@stack2027/ui/components/layouts/container";
import type { ReactNode } from "react";

/** Link de navegação usado pelos componentes de navbar. */
export interface NavbarLink {
  href: string;
  label: string;
}

export interface Navbar01Props {
  /** Conteúdo central, normalmente a navegação desktop. */
  actionsCenter?: ReactNode;
  /** Conteúdo à esquerda, normalmente a marca/logo. */
  actionsLeft?: ReactNode;
  /** Conteúdo à direita, normalmente ações e menu mobile. */
  actionsRight?: ReactNode;
}

/** Navbar de slots: a rota decide o que vai em cada posição. */
export function Navbar01({
  actionsCenter,
  actionsLeft,
  actionsRight,
}: Navbar01Props) {
  return (
    <Container
      className="flex w-full items-center justify-start gap-2"
      size={"2xl"}
    >
      <div className="flex w-full items-center justify-between gap-2">
        {actionsLeft}
        {actionsCenter}
      </div>
      {actionsRight ? (
        <div className="flex w-auto items-center justify-end gap-2">
          {actionsRight}
        </div>
      ) : null}
    </Container>
  );
}
