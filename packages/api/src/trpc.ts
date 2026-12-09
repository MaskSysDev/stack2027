import type { Permission } from "@stack2027/contracts/rbac";
import { hasPermission } from "@stack2027/contracts/rbac";
import { initTRPC, TRPCError } from "@trpc/server";

import type { Context } from "./context";

export const t = initTRPC.context<Context>().create();

const { router, procedure } = t;

export { router };
export const publicProcedure = procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!(ctx.session && ctx.actor)) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Faça login para continuar.",
    });
  }

  if (ctx.actor.banned) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Conta banida.",
    });
  }

  return next({
    ctx: {
      ...ctx,
      actor: ctx.actor,
      session: ctx.session,
    },
  });
});

export function requirePermission(permission: Permission) {
  return protectedProcedure.use(({ ctx, next }) => {
    if (!hasPermission(ctx.actor.role, permission)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Você não tem permissão para executar esta ação.",
      });
    }

    return next();
  });
}
