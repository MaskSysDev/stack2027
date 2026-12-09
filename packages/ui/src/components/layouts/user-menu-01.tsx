import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@stack2027/ui/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stack2027/ui/components/ui/dropdown-menu";
import { getUserInitials } from "@stack2027/ui/lib/user-initials";
import { cn } from "@stack2027/ui/lib/utils";
import { BadgeCheck, LogOut, Settings } from "lucide-react";
import type { ComponentType, ReactElement, SVGProps } from "react";
import { Fragment } from "react";

/** Usuário exibido no menu. */
export interface UserMenu01User {
  avatarUrl?: string;
  email?: string;
  name: string;
}

/** Ação exibida no menu do usuário. */
export interface UserMenu01Item {
  /** Ícone exibido antes do rótulo. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Rótulo da ação. */
  label: string;
  /** Callback executado ao selecionar o item. */
  onSelect?: () => void;
  /** Renderiza um separador antes do item. */
  separatorBefore?: boolean;
  /** Estilo destrutivo para ações como sair. */
  variant?: "default" | "destructive";
}

export interface UserMenu01Props {
  /** Alinhamento horizontal do painel. */
  align?: "start" | "center" | "end";
  /** Classes extras no painel. */
  contentClassName?: string;
  /** Itens de ação; o padrão usa Conta, Configurações e Sair. */
  items?: readonly UserMenu01Item[];
  /** Lado em que o painel abre. */
  side?: "top" | "right" | "bottom" | "left";
  /** Distância entre gatilho e painel. */
  sideOffset?: number;
  /** Gatilho do contexto (avatar no header, botão completo na sidebar). */
  trigger: ReactElement;
  /** Usuário exibido no cabeçalho do menu. */
  user: UserMenu01User;
}

/** Ações padrão do menu do usuário. */
export const userMenu01DefaultItems: readonly UserMenu01Item[] = [
  { icon: BadgeCheck, label: "Conta" },
  { icon: Settings, label: "Configurações" },
  {
    icon: LogOut,
    label: "Sair",
    separatorBefore: true,
    variant: "destructive",
  },
];

/**
 * Menu do usuário compartilhado pelo header e pelo rodapé da sidebar. O
 * gatilho continua específico de cada contexto; o conteúdo e as ações ficam
 * centralizados aqui.
 */
export function UserMenu01({
  align = "end",
  contentClassName,
  items = userMenu01DefaultItems,
  side = "bottom",
  sideOffset = 4,
  trigger,
  user,
}: UserMenu01Props) {
  const initials = getUserInitials(user.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        align={align}
        className={cn("min-w-56 rounded-lg", contentClassName)}
        side={side}
        sideOffset={sideOffset}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar className="size-8 rounded-lg">
                <AvatarImage alt={user.name} src={user.avatarUrl} />
                <AvatarFallback className="rounded-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                {user.email ? (
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                ) : null}
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {items.length > 0 ? <DropdownMenuSeparator /> : null}
        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <Fragment key={item.label}>
              {index > 0 && item.separatorBefore ? (
                <DropdownMenuSeparator />
              ) : null}
              <DropdownMenuItem onClick={item.onSelect} variant={item.variant}>
                {Icon ? <Icon aria-hidden="true" /> : null}
                {item.label}
              </DropdownMenuItem>
            </Fragment>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
