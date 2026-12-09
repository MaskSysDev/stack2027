import { z } from "zod";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./auth";
import { paginationQuerySchema, SORT_DIRECTIONS } from "./pagination";
import { roleSchema } from "./rbac";

export const USERS_SORT_FIELDS = [
  "name",
  "email",
  "role",
  "createdAt",
] as const;
export type UsersSortField = (typeof USERS_SORT_FIELDS)[number];

export const userIdSchema = z
  .string()
  .min(1, "Identificador de usuário inválido.");

const usersSortFieldSchema = z.enum(USERS_SORT_FIELDS, {
  message: "Campo de ordenação inválido.",
});

const sortDirectionSchema = z.enum(SORT_DIRECTIONS, {
  message: "Direção de ordenação inválida.",
});

/**
 * Aceita `true`/`false` (JSON) e `"true"`/`"false"` (search params) porque a
 * mesma listagem é consumida pela rota e pela procedure tRPC.
 */
const booleanQuerySchema = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((value) => value === true || value === "true");

export const usersFilterSchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  role: roleSchema.optional(),
  banned: booleanQuerySchema.optional(),
  sortBy: usersSortFieldSchema.default("createdAt"),
  sortDir: sortDirectionSchema.default("desc"),
});

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome do usuário.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Informe um e-mail válido.")),
  password: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `A senha deve ter ao menos ${MIN_PASSWORD_LENGTH} caracteres.`
    )
    .max(
      MAX_PASSWORD_LENGTH,
      `A senha deve ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.`
    ),
  role: roleSchema.default("user"),
});

export const updateUserRoleSchema = z.object({
  userId: userIdSchema,
  role: roleSchema,
});

export const toggleUserBanSchema = z
  .object({
    userId: userIdSchema,
    banned: z.boolean(),
    banReason: z
      .string()
      .trim()
      .max(280, "O motivo deve ter no máximo 280 caracteres.")
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (value.banned && !value.banReason) {
      ctx.addIssue({
        code: "custom",
        message: "Informe o motivo do banimento.",
        path: ["banReason"],
      });
    }
  });

/**
 * DTO seguro de usuário: nunca inclui `account`, hash de senha ou tokens de
 * sessão. `image` e `banReason` são anuláveis no banco.
 */
export const userDtoSchema = z.object({
  id: userIdSchema,
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  role: roleSchema,
  banned: z.boolean(),
  banReason: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export type UsersFilterInput = z.infer<typeof usersFilterSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type ToggleUserBanInput = z.infer<typeof toggleUserBanSchema>;
export type UserDto = z.infer<typeof userDtoSchema>;
