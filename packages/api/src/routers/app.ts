import { hasPermission } from "@stack2027/contracts/rbac";
import { task } from "@stack2027/db/schema/tasks";
import { and, eq, sql } from "drizzle-orm";

import { protectedProcedure, publicProcedure, router } from "../trpc";
import { taskRouter } from "./task";
import { userRouter } from "./user";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => ({ status: "ok" })),

  me: protectedProcedure.query(({ ctx }) => ({
    user: {
      id: ctx.session.user.id,
      name: ctx.session.user.name,
      email: ctx.session.user.email,
      image: ctx.session.user.image,
      role: ctx.actor.role,
      banned: ctx.actor.banned,
      emailVerified: ctx.actor.emailVerified,
    },
  })),

  dashboard: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      const personalConditions = and(
        eq(task.ownerId, ctx.actor.id),
        sql`${task.status} != 'archived'`
      );
      const [personal] = await ctx.db
        .select({
          total: sql<number>`count(*)::int`,
          pending: sql<number>`count(*) filter (where ${task.status} in ('todo', 'in_progress'))::int`,
          completed: sql<number>`count(*) filter (where ${task.status} = 'done')::int`,
        })
        .from(task)
        .where(personalConditions);

      const isGlobal = hasPermission(ctx.actor.role, {
        dashboard: ["read-global"],
      });
      const globalSummary = isGlobal
        ? await ctx.db
            .select({
              total: sql<number>`count(*)::int`,
              pending: sql<number>`count(*) filter (where ${task.status} in ('todo', 'in_progress'))::int`,
              completed: sql<number>`count(*) filter (where ${task.status} = 'done')::int`,
            })
            .from(task)
        : undefined;

      return {
        personal: personal ?? { total: 0, pending: 0, completed: 0 },
        global: globalSummary?.[0],
      };
    }),
  }),

  task: taskRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
