import { AuthorizationError, assertTaskPolicy } from "@stack2027/auth/policy";
import type { TaskResourceAttributes } from "@stack2027/contracts/abac";
import type { TaskDto } from "@stack2027/contracts/tasks";
import {
  createTaskSchema,
  taskDtoSchema,
  taskIdSchema,
  tasksFilterSchema,
  updateTaskSchema,
} from "@stack2027/contracts/tasks";
import { user } from "@stack2027/db/schema/auth";
import { task } from "@stack2027/db/schema/tasks";
import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";

import { protectedProcedure, requirePermission, router } from "../trpc";

const toggleLockInputSchema = z.object({
  id: taskIdSchema,
  isLocked: z.boolean(),
});

function toPolicyAttributes(record: {
  task: typeof task.$inferSelect;
  owner: typeof user.$inferSelect;
}): TaskResourceAttributes {
  return {
    id: record.task.id,
    ownerId: record.task.ownerId,
    assigneeId: record.task.assigneeId,
    status: record.task.status,
    visibility: record.task.visibility,
    isLocked: record.task.isLocked,
    ownerRole: record.owner.role as TaskResourceAttributes["ownerRole"],
  };
}

function throwTrpcError(error: unknown): never {
  if (error instanceof AuthorizationError) {
    let code: "FORBIDDEN" | "NOT_FOUND" | "BAD_REQUEST" = "BAD_REQUEST";
    if (error.code === "FORBIDDEN") {
      code = "FORBIDDEN";
    } else if (error.code === "NOT_FOUND") {
      code = "NOT_FOUND";
    }
    throw new TRPCError({ code, message: error.message });
  }
  throw error;
}

function getTaskVisibilityFilter(
  scope: "mine" | "assigned" | "all",
  actorId: string,
  scopeAll: boolean
) {
  if (scopeAll) {
    return;
  }
  if (scope === "assigned") {
    return eq(task.assigneeId, actorId);
  }
  if (scope === "mine") {
    return or(
      eq(task.ownerId, actorId),
      eq(task.assigneeId, actorId),
      eq(task.visibility, "team")
    );
  }
  return or(
    eq(task.ownerId, actorId),
    eq(task.assigneeId, actorId),
    eq(task.visibility, "team")
  );
}

function getTaskOrderColumn(
  sortBy:
    | "createdAt"
    | "updatedAt"
    | "dueDate"
    | "title"
    | "status"
    | "priority"
) {
  if (sortBy === "title") {
    return task.title;
  }
  if (sortBy === "status") {
    return task.status;
  }
  if (sortBy === "priority") {
    return task.priority;
  }
  if (sortBy === "dueDate") {
    return task.dueDate;
  }
  if (sortBy === "updatedAt") {
    return task.updatedAt;
  }
  return task.createdAt;
}

function mapTaskDto(record: {
  task: typeof task.$inferSelect;
  owner: typeof user.$inferSelect;
  assignee: typeof user.$inferSelect | null;
}): TaskDto {
  const item = record.task;
  return taskDtoSchema.parse({
    id: item.id,
    title: item.title,
    description: item.description,
    status: item.status,
    priority: item.priority,
    visibility: item.visibility,
    isLocked: item.isLocked,
    dueDate: item.dueDate?.toISOString() ?? null,
    ownerId: item.ownerId,
    ownerName: record.owner.name,
    ownerRole: record.owner.role,
    assigneeId: item.assigneeId,
    assigneeName: record.assignee?.name ?? null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  });
}

export const taskRouter = router({
  list: protectedProcedure
    .input(tasksFilterSchema)
    .query(async ({ ctx, input }) => {
      const owner = alias(user, "task_owner");
      const assignee = alias(user, "task_assignee");
      const canViewAll =
        ctx.actor.role === "admin" || ctx.actor.role === "superadmin";
      const scopeAll = input.scope === "all" && canViewAll;

      const visibilityFilter = getTaskVisibilityFilter(
        input.scope,
        ctx.actor.id,
        scopeAll
      );

      const conditions = [
        visibilityFilter,
        input.status ? eq(task.status, input.status) : undefined,
        input.priority ? eq(task.priority, input.priority) : undefined,
        input.visibility ? eq(task.visibility, input.visibility) : undefined,
        input.q ? ilike(task.title, `%${input.q}%`) : undefined,
      ].filter((condition) => condition !== undefined);

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      const orderColumn = getTaskOrderColumn(input.sortBy);
      const orderBy =
        input.sortDir === "asc" ? asc(orderColumn) : desc(orderColumn);
      const offset = (input.page - 1) * input.pageSize;

      const [rows, countRows] = await Promise.all([
        ctx.db
          .select({ task, owner, assignee })
          .from(task)
          .innerJoin(owner, eq(task.ownerId, owner.id))
          .leftJoin(assignee, eq(task.assigneeId, assignee.id))
          .where(where)
          .orderBy(orderBy)
          .limit(input.pageSize)
          .offset(offset),
        ctx.db
          .select({ total: sql<number>`count(*)::int` })
          .from(task)
          .where(where),
      ]);

      const total = countRows[0]?.total ?? 0;
      return {
        items: rows.map(mapTaskDto),
        total,
        page: input.page,
        pageSize: input.pageSize,
        pageCount: Math.ceil(total / input.pageSize),
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: taskIdSchema }))
    .query(async ({ ctx, input }) => {
      const owner = alias(user, "task_owner");
      const assignee = alias(user, "task_assignee");
      const row = await ctx.db
        .select({ task, owner, assignee })
        .from(task)
        .innerJoin(owner, eq(task.ownerId, owner.id))
        .leftJoin(assignee, eq(task.assigneeId, assignee.id))
        .where(eq(task.id, input.id))
        .limit(1);

      if (row[0]) {
        try {
          assertTaskPolicy(ctx.actor, "read", toPolicyAttributes(row[0]));
        } catch (error) {
          throwTrpcError(error);
        }
        return mapTaskDto(row[0]);
      }

      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Tarefa não encontrada.",
      });
    }),

  create: protectedProcedure
    .input(createTaskSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        assertTaskPolicy(ctx.actor, "create");
      } catch (error) {
        throwTrpcError(error);
      }
      const isPrivileged =
        ctx.actor.role === "admin" || ctx.actor.role === "superadmin";
      const [created] = await ctx.db
        .insert(task)
        .values({
          title: input.title,
          description: input.description ?? null,
          status: input.status,
          priority: input.priority,
          visibility: input.visibility,
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          ownerId: ctx.actor.id,
          assigneeId: isPrivileged ? (input.assigneeId ?? null) : null,
          isLocked: isPrivileged ? (input.isLocked ?? false) : false,
        })
        .returning();

      if (!created) {
        throw new Error("Falha ao criar a tarefa.");
      }
      return created;
    }),

  update: protectedProcedure
    .input(updateTaskSchema)
    .mutation(async ({ ctx, input }) => {
      const owner = alias(user, "task_owner");
      const row = await ctx.db
        .select({ task, owner })
        .from(task)
        .innerJoin(owner, eq(task.ownerId, owner.id))
        .where(eq(task.id, input.id))
        .limit(1);
      if (!row[0]) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tarefa não encontrada.",
        });
      }

      try {
        assertTaskPolicy(ctx.actor, "update", toPolicyAttributes(row[0]));
      } catch (error) {
        throwTrpcError(error);
      }
      const isPrivileged =
        ctx.actor.role === "admin" || ctx.actor.role === "superadmin";
      const { id: _id, assigneeId, isLocked, ...fields } = input;
      let dueDate: Date | null | undefined;
      if (fields.dueDate === null) {
        dueDate = null;
      } else if (fields.dueDate) {
        dueDate = new Date(fields.dueDate);
      }
      const privilegedUpdates = isPrivileged
        ? {
            assigneeId: assigneeId ?? undefined,
            isLocked: isLocked ?? undefined,
          }
        : {};
      const updates = {
        ...fields,
        dueDate,
        ...privilegedUpdates,
        updatedAt: new Date(),
      };

      const [updated] = await ctx.db
        .update(task)
        .set(updates)
        .where(eq(task.id, input.id))
        .returning();
      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: taskIdSchema }))
    .mutation(async ({ ctx, input }) => {
      const owner = alias(user, "task_owner");
      const row = await ctx.db
        .select({ task, owner })
        .from(task)
        .innerJoin(owner, eq(task.ownerId, owner.id))
        .where(eq(task.id, input.id))
        .limit(1);
      if (!row[0]) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tarefa não encontrada.",
        });
      }
      try {
        assertTaskPolicy(ctx.actor, "delete", toPolicyAttributes(row[0]));
      } catch (error) {
        throwTrpcError(error);
      }
      await ctx.db.delete(task).where(eq(task.id, input.id));
      return { id: input.id };
    }),

  toggleLock: requirePermission({ task: ["lock"] })
    .input(toggleLockInputSchema)
    .mutation(async ({ ctx, input }) => {
      const owner = alias(user, "task_owner");
      const row = await ctx.db
        .select({ task, owner })
        .from(task)
        .innerJoin(owner, eq(task.ownerId, owner.id))
        .where(eq(task.id, input.id))
        .limit(1);
      if (!row[0]) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tarefa não encontrada.",
        });
      }
      try {
        assertTaskPolicy(ctx.actor, "lock", toPolicyAttributes(row[0]));
      } catch (error) {
        throwTrpcError(error);
      }
      const [updated] = await ctx.db
        .update(task)
        .set({ isLocked: input.isLocked, updatedAt: new Date() })
        .where(eq(task.id, input.id))
        .returning();
      return updated;
    }),
});
