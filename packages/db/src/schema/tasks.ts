import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_VISIBILITIES,
} from "@stack2027/contracts/tasks";
import { defineRelationsPart } from "drizzle-orm";
import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const task = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status", { enum: TASK_STATUSES }).default("todo").notNull(),
    priority: text("priority", { enum: TASK_PRIORITIES })
      .default("medium")
      .notNull(),
    visibility: text("visibility", { enum: TASK_VISIBILITIES })
      .default("private")
      .notNull(),
    isLocked: boolean("is_locked").default(false).notNull(),
    dueDate: timestamp("due_date", { withTimezone: true }),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    assigneeId: text("assignee_id").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("task_owner_idx").on(table.ownerId),
    index("task_assignee_idx").on(table.assigneeId),
    index("task_status_idx").on(table.status),
  ]
);

export const taskRelations = defineRelationsPart({ user, task }, (r) => ({
  user: {
    tasksOwned: r.many.task({ alias: "task_owner" }),
    tasksAssigned: r.many.task({ alias: "task_assignee" }),
  },
  task: {
    owner: r.one.user({
      from: r.task.ownerId,
      to: r.user.id,
      alias: "task_owner",
    }),
    assignee: r.one.user({
      from: r.task.assigneeId,
      to: r.user.id,
      alias: "task_assignee",
    }),
  },
}));
