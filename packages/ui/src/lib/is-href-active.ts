/** Verifica se o destino é navegável (definido e diferente de `#`). */
export const isNavigableHref = (href?: string): href is string =>
  Boolean(href && href !== "#");

/** Rota ativa por igualdade ou prefixo; `#` ou vazio nunca contam como ativos. */
export const isHrefActive = (pathname: string, href?: string) =>
  isNavigableHref(href) &&
  (pathname === href || pathname.startsWith(`${href}/`));
