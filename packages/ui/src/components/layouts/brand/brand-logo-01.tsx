import { cn } from "@stack2027/ui/lib/utils";
import type { LinkProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

/** Caminhos dos SVGs de marca por tema. */
export interface BrandLogo01Sources {
  /** Texto alternativo acessível da imagem. */
  alt: string;
  /** SVG exibido no tema escuro. */
  darkSrc: string;
  /** Altura intrínseca do wordmark em pixels. */
  height: number;
  /** SVG do ícone compacto, sem variante de tema. */
  iconSrc: string;
  /** SVG exibido no tema claro. */
  lightSrc: string;
  /** Largura intrínseca do wordmark em pixels. */
  width: number;
}

export interface BrandLogo01Props {
  /** Caminhos dos SVGs. */
  brand: BrandLogo01Sources;
  /** Classes aplicadas ao link. */
  className?: string;
  /** Segmento exibido: wordmark completo ou só o ícone. */
  compact?: boolean;
  /** Ação executada ao clicar na marca (ex.: fechar o menu mobile). */
  onClick?: () => void;
  /** Rota do link da marca. Padrão: `/`. */
  to?: LinkProps["to"];
}

/** Marca clicável com wordmarks distintos para tema claro e escuro. */
export function BrandLogo01({
  brand,
  className,
  compact = false,
  onClick,
  to = "/",
}: BrandLogo01Props) {
  const { alt, darkSrc, height, iconSrc, lightSrc, width } = brand;

  return (
    <Link
      aria-label={alt}
      className={cn(
        "focus-visible:ring-ring/50 flex shrink-0 items-center rounded-md transition-opacity outline-none hover:opacity-80 focus-visible:ring-2",
        className
      )}
      onClick={onClick}
      to={to}
    >
      {compact ? (
        <img alt="" className="size-8" height={32} src={iconSrc} width={32} />
      ) : (
        <>
          <img
            alt=""
            className="dark:hidden"
            height={height}
            src={lightSrc}
            width={width}
          />
          <img
            alt=""
            className="hidden dark:block"
            height={height}
            src={darkSrc}
            width={width}
          />
        </>
      )}
    </Link>
  );
}
