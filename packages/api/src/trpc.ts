import type { ActorContext } from "@stack2027/contracts/abac";
import type { Permission } from "@stack2027/contracts/rbac";
import { hasPermission, roleSchema } from "@stack2027/contracts/rbac";
import { user } from "@stack2027/db/schema/auth";
import { initTRPC, TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";

import type { Context } from "./context";

export const t = initTRPC.context<Context>().create();

const { router, procedure } = t;

export { router };
export const publicProcedure = procedure;

/** Revalida identidade, role e banimento contra o banco em toda procedure protegida. */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!(ctx.session && ctx.actor)) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Faça login para continuar.",
    });
  }

  const [currentUser] = await ctx.db
    .select({
      banned: user.banned,
      emailVerified: user.emailVerified,
      id: user.id,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, ctx.session.user.id))
    .limit(1);

  if (!currentUser) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Faça login para continuar.",
    });
  }

  const role = roleSchema.safeParse(currentUser.role);
  if (!role.success) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Papel da conta inválido.",
    });
  }

  const actor: ActorContext = {
    banned: currentUser.banned,
    emailVerified: currentUser.emailVerified,
    id: currentUser.id,
    role: role.data,
  };

  if (actor.banned) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Conta banida.",
    });
  }

  return next({
    ctx: {
      ...ctx,
      actor,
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
