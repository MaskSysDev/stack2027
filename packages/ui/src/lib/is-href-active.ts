/** Rota ativa por igualdade ou prefixo; `#` nunca conta como ativa. */
export const isHrefActive = (pathname: string, href: string) =>
  href !== "#" && (pathname === href || pathname.startsWith(`${href}/`));
