import type {
  ActorContext,
  TaskResourceAttributes,
} from "@stack2027/contracts/abac";
import { canAccessTask } from "@stack2027/contracts/abac";
import type {
  TaskDto,
  TaskPriority,
  TaskStatus,
  TasksFilterInput,
  TaskVisibility,
} from "@stack2027/contracts/tasks";
import {
  createTaskSchema,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_VISIBILITIES,
  taskPrioritySchema,
  taskStatusSchema,
  tasksFilterSchema,
  taskVisibilitySchema,
  updateTaskSchema,
} from "@stack2027/contracts/tasks";
import type { UserDto } from "@stack2027/contracts/users";
import { PageHeader01 } from "@stack2027/ui/components/blocks/page-header-01";
import { DataTable } from "@stack2027/ui/components/data-table/data-table";
import { DataTableColumnHeader } from "@stack2027/ui/components/data-table/data-table-column-header";
import { dataTableFeatures } from "@stack2027/ui/components/data-table/data-table-features";
import { DataTablePagination } from "@stack2027/ui/components/data-table/data-table-pagination";
import { DataTableToolbar } from "@stack2027/ui/components/data-table/data-table-toolbar";
import { FormField01 } from "@stack2027/ui/components/forms/form-field-01";
import { SelectField01 } from "@stack2027/ui/components/forms/select-field-01";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@stack2027/ui/components/ui/alert-dialog";
import { Badge } from "@stack2027/ui/components/ui/badge";
import { Button } from "@stack2027/ui/components/ui/button";
import { Checkbox } from "@stack2027/ui/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@stack2027/ui/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@stack2027/ui/components/ui/field";
import { Textarea } from "@stack2027/ui/components/ui/textarea";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type {
  ColumnDef,
  PaginationState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import { useTable } from "@tanstack/react-table";
import {
  CheckIcon,
  LockKeyholeIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/_admin/tasks")({
  validateSearch: tasksFilterSchema,
  loaderDeps: ({ search }) => ({ ...search }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      context.trpc.task.list.queryOptions(deps)
    ),
  component: TasksPage,
});

const emptyTasks: TaskDto[] = [];
const emptyUsers: UserDto[] = [];

const taskStatusLabels = {
  todo: "A fazer",
  in_progress: "Em andamento",
  done: "Concluída",
  archived: "Arquivada",
} as const satisfies Record<TaskStatus, string>;

const taskPriorityLabels = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
} as const satisfies Record<TaskPriority, string>;

const taskVisibilityLabels = {
  private: "Privada",
  team: "Equipe",
} as const satisfies Record<TaskVisibility, string>;

const taskFormSchema = createTaskSchema.extend({
  assigneeId: z.string(),
  description: createTaskSchema.shape.description.unwrap(),
  dueDate: z.union([z.literal(""), z.iso.date()]),
  isLocked: z.boolean(),
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  visibility: taskVisibilitySchema,
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

function isTaskVisibility(value: string): value is TaskVisibility {
  return TASK_VISIBILITIES.some((visibility) => visibility === value);
}

function isUpdaterFunction<T>(
  updater: Updater<T>
): updater is (previous: T) => T {
  return typeof updater === "function";
}

function resolveUpdater<T>(updater: Updater<T>, current: T): T {
  if (isUpdaterFunction(updater)) {
    return updater(current);
  }
  return updater;
}

function getTaskAttributes(task: TaskDto): TaskResourceAttributes {
  return {
    assigneeId: task.assigneeId,
    id: task.id,
    isLocked: task.isLocked,
    ownerId: task.ownerId,
    ownerRole: task.ownerRole,
    status: task.status,
    visibility: task.visibility,
  };
}

function getTaskStatusVariant(
  status: TaskStatus
): "default" | "outline" | "secondary" {
  if (status === "done") {
    return "secondary";
  }
  if (status === "archived") {
    return "outline";
  }
  return "default";
}

function getTaskPriorityVariant(
  priority: TaskPriority
): "destructive" | "outline" | "secondary" {
  if (priority === "high") {
    return "destructive";
  }
  if (priority === "low") {
    return "outline";
  }
  return "secondary";
}

function getTaskSubmitLabel(
  isSubmitting: boolean,
  task: TaskDto | null
): string {
  if (isSubmitting) {
    return "Salvando...";
  }
  return task ? "Salvar alterações" : "Criar tarefa";
}

function getTaskFormValues(task?: TaskDto): TaskFormValues {
  return {
    assigneeId: task?.assigneeId ?? "",
    description: task?.description ?? "",
    dueDate: task?.dueDate
      ? new Date(task.dueDate).toISOString().slice(0, 10)
      : "",
    isLocked: task?.isLocked ?? false,
    priority: task?.priority ?? "medium",
    status: task?.status ?? "todo",
    title: task?.title ?? "",
    visibility: task?.visibility ?? "private",
  };
}

function toDueDate(value: string): string | null {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null;
}

function createTaskInput(values: TaskFormValues) {
  return createTaskSchema.parse({
    ...values,
    assigneeId: values.assigneeId || null,
    description: values.description?.trim() || undefined,
    dueDate: toDueDate(values.dueDate),
  });
}

function updateTaskInput(id: string, values: TaskFormValues) {
  return updateTaskSchema.parse({
    ...values,
    assigneeId: values.assigneeId || null,
    description: values.description?.trim() || null,
    dueDate: toDueDate(values.dueDate),
    id,
  });
}

function formatDueDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function TasksPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { actor, queryClient, trpc } = Route.useRouteContext();
  const tasksQuery = useQuery({
    ...trpc.task.list.queryOptions(search),
    placeholderData: keepPreviousData,
  });
  const canViewAll = actor.role === "admin" || actor.role === "superadmin";
  const canAssignTasks = canViewAll;
  const usersQuery = useQuery({
    ...trpc.user.list.queryOptions({
      page: 1,
      pageSize: 100,
      sortBy: "name",
      sortDir: "asc",
    }),
    enabled: canAssignTasks,
  });
  const tasks = tasksQuery.data?.items ?? emptyTasks;
  const total = tasksQuery.data?.total ?? 0;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formInstance, setFormInstance] = useState(0);
  const [editingTask, setEditingTask] = useState<TaskDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskDto | null>(null);

  const updateFilters = useCallback(
    (updates: Partial<TasksFilterInput>, replace = true) => {
      void navigate({
        replace,
        search: (previous) => ({
          ...previous,
          ...updates,
          page: 1,
        }),
      });
    },
    [navigate]
  );

  const invalidateTaskQueries = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: trpc.task.list.queryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.dashboard.summary.queryKey(),
      }),
    ]);
  }, [queryClient, trpc]);

  const closeTaskDialog = useCallback(() => {
    setDialogOpen(false);
  }, []);

  const createTaskMutation = useMutation(
    trpc.task.create.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async () => {
        await invalidateTaskQueries();
        toast.success("Tarefa criada.");
        closeTaskDialog();
      },
    })
  );
  const updateTaskMutation = useMutation(
    trpc.task.update.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async () => {
        await invalidateTaskQueries();
        toast.success("Tarefa atualizada.");
        closeTaskDialog();
      },
    })
  );
  const deleteTaskMutation = useMutation(
    trpc.task.delete.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async () => {
        await invalidateTaskQueries();
        setDeleteTarget(null);
        toast.success("Tarefa excluída.");
      },
    })
  );

  const openCreateDialog = useCallback(() => {
    setEditingTask(null);
    setFormInstance((current) => current + 1);
    setDialogOpen(true);
  }, []);
  const openEditDialog = useCallback((task: TaskDto) => {
    setEditingTask(task);
    setFormInstance((current) => current + 1);
    setDialogOpen(true);
  }, []);
  const handleCompleteTask = useCallback(
    (task: TaskDto) =>
      updateTaskMutation.mutate({ id: task.id, status: "done" }),
    [updateTaskMutation]
  );

  const columns = useMemo<ColumnDef<typeof dataTableFeatures, TaskDto>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tarefa" />
        ),
        cell: ({ row }) => (
          <div className="min-w-40">
            <p className="font-medium">{row.original.title}</p>
            {row.original.description ? (
              <p className="text-muted-foreground max-w-64 truncate text-xs">
                {row.original.description}
              </p>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => (
          <Badge variant={getTaskStatusVariant(row.original.status)}>
            {taskStatusLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "priority",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Prioridade" />
        ),
        cell: ({ row }) => (
          <Badge variant={getTaskPriorityVariant(row.original.priority)}>
            {taskPriorityLabels[row.original.priority]}
          </Badge>
        ),
      },
      {
        accessorKey: "visibility",
        header: "Visibilidade",
        cell: ({ row }) => taskVisibilityLabels[row.original.visibility],
      },
      {
        id: "people",
        header: "Dono / responsável",
        cell: ({ row }) => (
          <div className="min-w-36">
            <p>{row.original.ownerName.trim() || "—"}</p>
            <p className="text-muted-foreground text-xs">
              {row.original.assigneeName
                ? `Responsável: ${row.original.assigneeName}`
                : "Sem responsável"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "isLocked",
        header: "Bloqueio",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.isLocked ? (
            <Badge variant="outline">
              <LockKeyholeIcon aria-hidden="true" data-icon="inline-start" />
              Bloqueada
            </Badge>
          ) : (
            "—"
          ),
      },
      {
        accessorKey: "dueDate",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Prazo" />
        ),
        cell: ({ row }) => formatDueDate(row.original.dueDate),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Criada em" />
        ),
        cell: ({ row }) =>
          new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "medium",
          }).format(new Date(row.original.createdAt)),
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => (
          <TaskRowActions
            actor={actor}
            onComplete={handleCompleteTask}
            onDelete={setDeleteTarget}
            onEdit={openEditDialog}
            task={row.original}
          />
        ),
      },
    ],
    [actor, handleCompleteTask, openEditDialog]
  );

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: tasks,
    rowCount: total,
    manualPagination: true,
    manualSorting: true,
    state: {
      pagination: {
        pageIndex: search.page - 1,
        pageSize: search.pageSize,
      },
      sorting: [
        {
          desc: search.sortDir === "desc",
          id: search.sortBy,
        },
      ],
    },
    onPaginationChange: (updater: Updater<PaginationState>) => {
      const current = {
        pageIndex: search.page - 1,
        pageSize: search.pageSize,
      };
      const next = resolveUpdater(updater, current);
      void navigate({
        search: (previous) => ({
          ...previous,
          page: next.pageSize === current.pageSize ? next.pageIndex + 1 : 1,
          pageSize: next.pageSize,
        }),
      });
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      const current = [{ desc: search.sortDir === "desc", id: search.sortBy }];
      const next = resolveUpdater(updater, current);
      const [sort] = next;
      if (!sort) {
        return;
      }

      const sortBy = tasksFilterSchema.shape.sortBy.safeParse(sort.id);
      if (!sortBy.success) {
        return;
      }

      updateFilters({
        sortBy: sortBy.data,
        sortDir: sort.desc ? "desc" : "asc",
      });
    },
  });

  const statusOptions = [
    { label: "Todos os status", value: "" },
    ...TASK_STATUSES.map((status) => ({
      label: taskStatusLabels[status],
      value: status,
    })),
  ];
  const priorityOptions = [
    { label: "Todas as prioridades", value: "" },
    ...TASK_PRIORITIES.map((priority) => ({
      label: taskPriorityLabels[priority],
      value: priority,
    })),
  ];
  const visibilityOptions = [
    { label: "Todas as visibilidades", value: "" },
    ...TASK_VISIBILITIES.map((visibility) => ({
      label: taskVisibilityLabels[visibility],
      value: visibility,
    })),
  ];
  const scopeOptions = [
    { label: "Visíveis para mim", value: "mine" },
    { label: "Atribuídas a mim", value: "assigned" },
    ...(canViewAll ? [{ label: "Todas as tarefas", value: "all" }] : []),
  ];
  const assignees = usersQuery.data?.items ?? emptyUsers;

  const handleSearchChange = useCallback(
    (value: string) => updateFilters({ q: value || undefined }),
    [updateFilters]
  );
  const handleStatusFilterChange = useCallback(
    (value: string) =>
      updateFilters({ status: isTaskStatus(value) ? value : undefined }),
    [updateFilters]
  );
  const handlePriorityFilterChange = useCallback(
    (value: string) =>
      updateFilters({
        priority: isTaskPriority(value) ? value : undefined,
      }),
    [updateFilters]
  );
  const handleVisibilityFilterChange = useCallback(
    (value: string) =>
      updateFilters({
        visibility: isTaskVisibility(value) ? value : undefined,
      }),
    [updateFilters]
  );
  const handleScopeFilterChange = useCallback(
    (value: string) => {
      const scope = tasksFilterSchema.shape.scope.safeParse(value);
      if (scope.success) {
        updateFilters({ scope: scope.data });
      }
    },
    [updateFilters]
  );
  const handleCreateOrUpdate = useCallback(
    (values: TaskFormValues) => {
      try {
        if (editingTask) {
          updateTaskMutation.mutate(updateTaskInput(editingTask.id, values));
        } else {
          createTaskMutation.mutate(createTaskInput(values));
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Não foi possível validar os dados da tarefa."
        );
      }
    },
    [createTaskMutation, editingTask, updateTaskMutation]
  );
  const handleDeleteTask = useCallback(() => {
    if (deleteTarget) {
      deleteTaskMutation.mutate({ id: deleteTarget.id });
    }
  }, [deleteTarget, deleteTaskMutation]);
  const handleDeleteDialogOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setDeleteTarget(null);
    }
  }, []);

  return (
    <section className="space-y-6">
      <PageHeader01
        actions={
          <Button onClick={openCreateDialog} type="button">
            <PlusIcon aria-hidden="true" data-icon="inline-start" />
            Nova tarefa
          </Button>
        }
        description="Organize, filtre e acompanhe as tarefas disponíveis para você."
        title="Tarefas"
      />

      <div className="border-border/60 bg-card flex flex-col gap-4 rounded-xl border p-4 shadow-sm">
        <DataTableToolbar
          onSearchChange={handleSearchChange}
          searchLabel="Buscar por título"
          searchPlaceholder="Digite para buscar..."
          searchValue={search.q ?? ""}
        >
          <SelectField01
            id="task-status-filter"
            isInvalid={false}
            label="Status"
            onValueChange={handleStatusFilterChange}
            options={statusOptions}
            value={search.status ?? ""}
          />
          <SelectField01
            id="task-priority-filter"
            isInvalid={false}
            label="Prioridade"
            onValueChange={handlePriorityFilterChange}
            options={priorityOptions}
            value={search.priority ?? ""}
          />
          <SelectField01
            id="task-visibility-filter"
            isInvalid={false}
            label="Visibilidade"
            onValueChange={handleVisibilityFilterChange}
            options={visibilityOptions}
            value={search.visibility ?? ""}
          />
          <SelectField01
            id="task-scope-filter"
            isInvalid={false}
            label="Escopo"
            onValueChange={handleScopeFilterChange}
            options={scopeOptions}
            value={search.scope}
          />
        </DataTableToolbar>

        <DataTable
          caption="Lista de tarefas"
          emptyMessage="Ajuste os filtros ou crie uma nova tarefa."
          errorMessage={
            tasksQuery.isError
              ? "Não foi possível carregar as tarefas. Tente novamente."
              : undefined
          }
          isLoading={tasksQuery.isPending}
          table={table}
          tableClassName="min-w-[72rem]"
        />
        <DataTablePagination table={table} total={total} />
      </div>

      <TaskFormDialog
        assignees={assignees}
        canAssignTasks={canAssignTasks}
        canLockTask={
          canAssignTasks &&
          (!editingTask ||
            canAccessTask(actor, "lock", getTaskAttributes(editingTask))
              .allowed)
        }
        isOpen={dialogOpen}
        isSubmitting={
          createTaskMutation.isPending || updateTaskMutation.isPending
        }
        key={`${formInstance}-${editingTask?.id ?? "new"}`}
        onOpenChange={setDialogOpen}
        onSave={handleCreateOrUpdate}
        task={editingTask}
      />

      <AlertDialog
        onOpenChange={handleDeleteDialogOpenChange}
        open={deleteTarget !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
            <AlertDialogDescription>
              A tarefa “{deleteTarget?.title ?? "selecionada"}” será excluída
              permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteTaskMutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteTaskMutation.isPending}
              onClick={handleDeleteTask}
              type="button"
              variant="destructive"
            >
              Excluir tarefa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

interface TaskRowActionsProps {
  actor: ActorContext;
  onComplete: (task: TaskDto) => void;
  onDelete: (task: TaskDto) => void;
  onEdit: (task: TaskDto) => void;
  task: TaskDto;
}

function TaskRowActions({
  actor,
  onComplete,
  onDelete,
  onEdit,
  task,
}: TaskRowActionsProps) {
  const attributes = getTaskAttributes(task);
  const canUpdate = canAccessTask(actor, "update", attributes).allowed;
  const canDelete = canAccessTask(actor, "delete", attributes).allowed;
  const canComplete =
    canUpdate && task.status !== "done" && task.status !== "archived";
  const handleEdit = useCallback(() => onEdit(task), [onEdit, task]);
  const handleComplete = useCallback(
    () => onComplete(task),
    [onComplete, task]
  );
  const handleDelete = useCallback(() => onDelete(task), [onDelete, task]);

  return (
    <div className="flex items-center gap-1">
      {canUpdate ? (
        <Button
          aria-label={`Editar tarefa ${task.title}`}
          onClick={handleEdit}
          size="icon"
          type="button"
          variant="ghost"
        >
          <PencilIcon aria-hidden="true" />
        </Button>
      ) : null}
      {canComplete ? (
        <Button
          aria-label={`Concluir tarefa ${task.title}`}
          onClick={handleComplete}
          size="icon"
          type="button"
          variant="ghost"
        >
          <CheckIcon aria-hidden="true" />
        </Button>
      ) : null}
      {canDelete ? (
        <Button
          aria-label={`Excluir tarefa ${task.title}`}
          onClick={handleDelete}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Trash2Icon aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}

interface TaskDescriptionFieldProps {
  errors: Array<{ message?: string } | undefined>;
  name: string;
  onBlur: () => void;
  onValueChange: (value: string) => void;
  value: string;
}

function TaskDescriptionField({
  errors,
  name,
  onBlur,
  onValueChange,
  value,
}: TaskDescriptionFieldProps) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) =>
      onValueChange(event.currentTarget.value),
    [onValueChange]
  );
  const errorId = "task-description-error";

  return (
    <Field className="md:col-span-2" data-invalid={errors.length > 0}>
      <FieldLabel htmlFor="task-description">Descrição</FieldLabel>
      <Textarea
        aria-describedby={errors.length > 0 ? errorId : undefined}
        aria-invalid={errors.length > 0}
        id="task-description"
        maxLength={2000}
        name={name}
        onBlur={onBlur}
        onChange={handleChange}
        value={value}
      />
      {errors.length > 0 ? <FieldError errors={errors} id={errorId} /> : null}
    </Field>
  );
}

interface TaskLockFieldProps {
  disabled: boolean;
  onValueChange: (value: boolean) => void;
  value: boolean;
}

function TaskLockField({ disabled, onValueChange, value }: TaskLockFieldProps) {
  const handleCheckedChange = useCallback(
    (checked: boolean | "indeterminate") => onValueChange(checked === true),
    [onValueChange]
  );

  return (
    <Field className="md:col-span-2" orientation="horizontal">
      <Checkbox
        aria-label="Bloquear alterações"
        checked={value}
        disabled={disabled}
        id="task-is-locked"
        onCheckedChange={handleCheckedChange}
      />
      <FieldLabel htmlFor="task-is-locked">Bloquear alterações</FieldLabel>
    </Field>
  );
}

interface TaskFormDialogProps {
  assignees: UserDto[];
  canAssignTasks: boolean;
  canLockTask: boolean;
  isOpen: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: TaskFormValues) => void;
  task: TaskDto | null;
}

function TaskFormDialog({
  assignees,
  canAssignTasks,
  canLockTask,
  isOpen,
  isSubmitting,
  onOpenChange,
  onSave,
  task,
}: TaskFormDialogProps) {
  const form = useForm({
    defaultValues: getTaskFormValues(task ?? undefined),
    validationLogic: revalidateLogic({
      mode: "blur",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: taskFormSchema,
    },
    onSubmit: ({ value }) => onSave(value),
  });
  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      event.stopPropagation();
      await form.handleSubmit();
    },
    [form]
  );
  const handleCancel = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Dialog onOpenChange={onOpenChange} open={isOpen}>
      <DialogContent className="max-h-[90svh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? "Editar tarefa" : "Criar tarefa"}</DialogTitle>
          <DialogDescription>
            Preencha os dados da tarefa. Os campos são validados antes do envio.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <form.Field name="title">
              {(field) => (
                <FormField01
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="task-title"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Título"
                  maxLength={200}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="status">
              {(field) => (
                <SelectField01
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="task-status"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Status"
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  options={TASK_STATUSES.map((status) => ({
                    label: taskStatusLabels[status],
                    value: status,
                  }))}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="priority">
              {(field) => (
                <SelectField01
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="task-priority"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Prioridade"
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  options={TASK_PRIORITIES.map((priority) => ({
                    label: taskPriorityLabels[priority],
                    value: priority,
                  }))}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="visibility">
              {(field) => (
                <SelectField01
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="task-visibility"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Visibilidade"
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  options={TASK_VISIBILITIES.map((visibility) => ({
                    label: taskVisibilityLabels[visibility],
                    value: visibility,
                  }))}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="dueDate">
              {(field) => (
                <FormField01
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="task-due-date"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Prazo"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  type="date"
                  value={field.state.value}
                />
              )}
            </form.Field>
            {canAssignTasks ? (
              <form.Field name="assigneeId">
                {(field) => (
                  <SelectField01
                    errors={field.state.meta.errors.map((error) => ({
                      message: error?.message,
                    }))}
                    id="task-assignee"
                    isInvalid={field.state.meta.errors.length > 0}
                    label="Responsável"
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    options={[
                      { label: "Sem responsável", value: "" },
                      ...assignees.map((assignee) => ({
                        label: assignee.name || assignee.email,
                        value: assignee.id,
                      })),
                    ]}
                    value={field.state.value}
                  />
                )}
              </form.Field>
            ) : null}
            <form.Field name="description">
              {(field) => (
                <TaskDescriptionField
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  value={field.state.value ?? ""}
                />
              )}
            </form.Field>
            {canLockTask ? (
              <form.Field name="isLocked">
                {(field) => (
                  <TaskLockField
                    disabled={isSubmitting}
                    onValueChange={field.handleChange}
                    value={field.state.value}
                  />
                )}
              </form.Field>
            ) : null}
          </FieldGroup>
          <DialogFooter className="mt-6">
            <Button
              disabled={isSubmitting}
              onClick={handleCancel}
              type="button"
              variant="outline"
            >
              Cancelar
            </Button>
            <Button disabled={isSubmitting} type="submit">
              {getTaskSubmitLabel(isSubmitting, task)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
