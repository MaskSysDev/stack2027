import { z } from "zod";
import { paginationQuerySchema, SORT_DIRECTIONS } from "./pagination";
import { roleSchema } from "./rbac";

export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "done",
  "archived",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_VISIBILITIES = ["private", "team"] as const;
export type TaskVisibility = (typeof TASK_VISIBILITIES)[number];

export const TASKS_SCOPES = ["mine", "assigned", "all"] as const;
export type TasksScope = (typeof TASKS_SCOPES)[number];

export const TASKS_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "dueDate",
  "title",
  "status",
  "priority",
] as const;
export type TasksSortField = (typeof TASKS_SORT_FIELDS)[number];

export const taskIdSchema = z.uuid("Identificador de tarefa inválido.");
export const taskStatusSchema = z.enum(TASK_STATUSES, {
  message: "Status de tarefa inválido.",
});
export const taskPrioritySchema = z.enum(TASK_PRIORITIES, {
  message: "Prioridade inválida.",
});
export const taskVisibilitySchema = z.enum(TASK_VISIBILITIES, {
  message: "Visibilidade inválida.",
});
export const tasksScopeSchema = z.enum(TASKS_SCOPES, {
  message: "Escopo de listagem inválido.",
});
export const tasksSortFieldSchema = z.enum(TASKS_SORT_FIELDS, {
  message: "Campo de ordenação inválido.",
});
export const sortDirectionSchema = z.enum(SORT_DIRECTIONS, {
  message: "Direção de ordenação inválida.",
});

const taskTitleSchema = z
  .string()
  .trim()
  .min(1, "Informe o título da tarefa.")
  .max(200, "O título deve ter no máximo 200 caracteres.");

const taskDescriptionSchema = z
  .string()
  .trim()
  .max(2000, "A descrição deve ter no máximo 2000 caracteres.");

const taskDueDateSchema = z.iso.datetime({ offset: true });

/**
 * `ownerId` não faz parte do contrato de entrada: o servidor sempre o define
 * como o ator autenticado. `isLocked` é aceito aqui apenas para
 * `admin`/`superadmin`; o handler remove o campo para usuários comuns.
 */
export const createTaskSchema = z.object({
  title: taskTitleSchema,
  description: taskDescriptionSchema.optional(),
  status: taskStatusSchema.default("todo"),
  priority: taskPrioritySchema.default("medium"),
  visibility: taskVisibilitySchema.default("private"),
  dueDate: taskDueDateSchema.nullable().optional(),
  assigneeId: z.string().min(1, "Responsável inválido.").nullable().optional(),
  isLocked: z.boolean().optional(),
});

export const updateTaskSchema = z
  .object({
    id: taskIdSchema,
    title: taskTitleSchema.optional(),
    description: taskDescriptionSchema.nullable().optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    visibility: taskVisibilitySchema.optional(),
    dueDate: taskDueDateSchema.nullable().optional(),
    assigneeId: z
      .string()
      .min(1, "Responsável inválido.")
      .nullable()
      .optional(),
    isLocked: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 1, {
    message: "Informe ao menos um campo para atualizar.",
  });

/**
 * Filtros de listagem usados como fonte de verdade tanto nos search params
 * da rota quanto na procedure tRPC (`scope: "all"` é validado por RBAC).
 */
export const tasksFilterSchema = paginationQuerySchema.extend({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  visibility: taskVisibilitySchema.optional(),
  scope: tasksScopeSchema.default("mine"),
  q: z.string().trim().max(100).optional(),
  sortBy: tasksSortFieldSchema.default("createdAt"),
  sortDir: sortDirectionSchema.default("desc"),
});

/**
 * DTO devolvido pela API. Datas trafegam como ISO 8601 e os nomes do dono e
 * do responsável acompanham a tarefa para evitar N+1 na tabela.
 */
export const taskDtoSchema = z.object({
  id: taskIdSchema,
  title: z.string(),
  description: z.string().nullable(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  visibility: taskVisibilitySchema,
  isLocked: z.boolean(),
  dueDate: taskDueDateSchema.nullable(),
  ownerId: z.string().min(1),
  ownerName: z.string(),
  ownerRole: roleSchema,
  assigneeId: z.string().min(1).nullable(),
  assigneeName: z.string().nullable(),
  createdAt: taskDueDateSchema,
  updatedAt: taskDueDateSchema,
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TasksFilterInput = z.infer<typeof tasksFilterSchema>;
export type TaskDto = z.infer<typeof taskDtoSchema>;
