import { z } from "zod";

const fallbackRedirect = "/dashboard";
const redirectOrigin = "http://admin.invalid";
const trailingSlashes = /\/+$/u;

export const redirectSearchSchema = z
  .object({ redirect: z.string().optional() })
  .transform(({ redirect }) => ({
    redirect: sanitizeRedirect(redirect),
  }));

/** Mantém apenas destinos locais e evita voltar às telas de autenticação. */
export function sanitizeRedirect(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return fallbackRedirect;
  }

  const target = new URL(value, redirectOrigin);
  const pathname = target.pathname.replace(trailingSlashes, "") || "/";
  if (
    target.origin !== redirectOrigin ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return fallbackRedirect;
  }

  return `${pathname}${target.search}${target.hash}`;
}
