import type { ComponentType, SVGProps } from "react";

/** Item de navegação compartilhado por navbar, menu mobile e sidebar. */
export interface NavItem {
  /** Subitens exibidos em menu suspenso ou colapsável. */
  children?: readonly NavItem[];
  /** Aberto por padrão quando tem subitens (sidebar). */
  defaultOpen?: boolean;
  /** Texto de apoio exibido no submenu rico. */
  description?: string;
  /** Rota do link (opcional em itens que apenas agrupam subitens). */
  href?: string;
  /** Ícone exibido antes do rótulo. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Texto exibido no menu. */
  label: string;
}
