import {
  AuthorizationError,
  assertUserAdminPolicy,
} from "@stack2027/auth/policy";
import type { Role } from "@stack2027/contracts/rbac";
import type { UserDto } from "@stack2027/contracts/users";
import {
  createUserSchema,
  toggleUserBanSchema,
  updateUserRoleSchema,
  userDtoSchema,
  usersFilterSchema,
} from "@stack2027/contracts/users";
import { user } from "@stack2027/db/schema/auth";
import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";

import { requirePermission, router } from "../trpc";

function throwTrpcError(error: unknown): never {
  if (error instanceof AuthorizationError) {
    let code: "FORBIDDEN" | "NOT_FOUND" | "BAD_REQUEST" = "BAD_REQUEST";
    if (error.code === "FORBIDDEN") {
      code = "FORBIDDEN";
    } else if (error.code === "NOT_FOUND") {
      code = "NOT_FOUND";
    }
    throw new TRPCError({
      code,
      message: error.message,
    });
  }
  throw error;
}

function toUserDto(record: typeof user.$inferSelect): UserDto {
  return userDtoSchema.parse({
    id: record.id,
    name: record.name,
    email: record.email,
    emailVerified: record.emailVerified,
    image: record.image,
    role: record.role,
    banned: record.banned,
    banReason: record.banReason,
    createdAt: record.createdAt.toISOString(),
  });
}

function getUserOrderColumn(sortBy: "name" | "email" | "role" | "createdAt") {
  if (sortBy === "name") {
    return user.name;
  }
  if (sortBy === "email") {
    return user.email;
  }
  if (sortBy === "role") {
    return user.role;
  }
  return user.createdAt;
}

export const userRouter = router({
  list: requirePermission({ user: ["list"] })
    .input(usersFilterSchema)
    .query(async ({ ctx, input }) => {
      const conditions = [
        input.q
          ? or(
              ilike(user.name, `%${input.q}%`),
              ilike(user.email, `%${input.q}%`)
            )
          : undefined,
        input.role ? eq(user.role, input.role) : undefined,
        typeof input.banned === "boolean"
          ? eq(user.banned, input.banned)
          : undefined,
      ].filter((condition) => condition !== undefined);
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      const orderColumn = getUserOrderColumn(input.sortBy);
      const orderBy =
        input.sortDir === "asc" ? asc(orderColumn) : desc(orderColumn);
      const offset = (input.page - 1) * input.pageSize;

      const [rows, countRows] = await Promise.all([
        ctx.db
          .select()
          .from(user)
          .where(where)
          .orderBy(orderBy)
          .limit(input.pageSize)
          .offset(offset),
        ctx.db
          .select({ total: sql<number>`count(*)::int` })
          .from(user)
          .where(where),
      ]);
      const total = countRows[0]?.total ?? 0;

      return {
        items: rows.map(toUserDto),
        total,
        page: input.page,
        pageSize: input.pageSize,
        pageCount: Math.ceil(total / input.pageSize),
      };
    }),

  create: requirePermission({ user: ["create"] })
    .input(createUserSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        assertUserAdminPolicy(ctx.actor, "create", undefined, input.role);
      } catch (error) {
        throwTrpcError(error);
      }

      const created = await ctx.auth.api.createUser({
        body: {
          name: input.name,
          email: input.email,
          password: input.password,
          role: input.role,
        },
        headers: ctx.requestHeaders,
      });

      return created;
    }),

  setRole: requirePermission({ user: ["set-role"] })
    .input(updateUserRoleSchema)
    .mutation(async ({ ctx, input }) => {
      const row = await ctx.db
        .select()
        .from(user)
        .where(eq(user.id, input.userId))
        .limit(1);
      if (!row[0]) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado.",
        });
      }

      try {
        assertUserAdminPolicy(
          ctx.actor,
          "set-role",
          {
            id: row[0].id,
            role: row[0].role as Role,
            banned: row[0].banned,
          },
          input.role
        );
      } catch (error) {
        throwTrpcError(error);
      }

      await ctx.auth.api.setRole({
        body: {
          userId: input.userId,
          role: input.role,
        },
        headers: ctx.requestHeaders,
      });

      const [updated] = await ctx.db
        .update(user)
        .set({ role: input.role, updatedAt: new Date() })
        .where(eq(user.id, input.userId))
        .returning();
      return updated ? toUserDto(updated) : null;
    }),

  toggleBan: requirePermission({ user: ["ban"] })
    .input(toggleUserBanSchema)
    .mutation(async ({ ctx, input }) => {
      const row = await ctx.db
        .select()
        .from(user)
        .where(eq(user.id, input.userId))
        .limit(1);
      if (!row[0]) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado.",
        });
      }

      try {
        assertUserAdminPolicy(ctx.actor, "ban", {
          id: row[0].id,
          role: row[0].role as Role,
          banned: row[0].banned,
        });
      } catch (error) {
        throwTrpcError(error);
      }

      if (input.banned) {
        await ctx.auth.api.banUser({
          body: {
            userId: input.userId,
            banReason: input.banReason,
          },
          headers: ctx.requestHeaders,
        });
      } else {
        await ctx.auth.api.unbanUser({
          body: { userId: input.userId },
          headers: ctx.requestHeaders,
        });
      }

      const [updated] = await ctx.db
        .select()
        .from(user)
        .where(eq(user.id, input.userId))
        .limit(1);
      return updated ? toUserDto(updated) : null;
    }),
});
