import type { ActorContext } from "@stack2027/contracts/abac";
import { canManageUser } from "@stack2027/contracts/abac";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@stack2027/contracts/auth";
import type { Role } from "@stack2027/contracts/rbac";
import {
  RESOURCES,
  ROLE_PERMISSIONS,
  ROLES,
  roleSchema,
} from "@stack2027/contracts/rbac";
import type { UserDto, UsersFilterInput } from "@stack2027/contracts/users";
import {
  createUserSchema,
  toggleUserBanSchema,
  usersFilterSchema,
} from "@stack2027/contracts/users";
import { AuthorizationMatrix } from "@stack2027/ui/components/blocks/authorization-matrix";
import { PageHeader01 } from "@stack2027/ui/components/blocks/page-header-01";
import { DataTable } from "@stack2027/ui/components/data-table/data-table";
import { DataTableColumnHeader } from "@stack2027/ui/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@stack2027/ui/components/data-table/data-table-features";
import { dataTableFeatures } from "@stack2027/ui/components/data-table/data-table-features";
import { DataTablePagination } from "@stack2027/ui/components/data-table/data-table-pagination";
import { DataTableToolbar } from "@stack2027/ui/components/data-table/data-table-toolbar";
import { FormField01 } from "@stack2027/ui/components/forms/form-field-01";
import { PasswordField01 } from "@stack2027/ui/components/forms/password-field-01";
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
import {
  NativeSelect,
  NativeSelectOption,
} from "@stack2027/ui/components/ui/native-select";
import { Textarea } from "@stack2027/ui/components/ui/textarea";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import type {
  ColumnDef,
  PaginationState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import { useTable } from "@tanstack/react-table";
import { PlusIcon } from "lucide-react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/_admin/users")({
  validateSearch: usersFilterSchema,
  loaderDeps: ({ search }) => ({ ...search }),
  loader: ({ context, deps }) => {
    if (context.actor.role !== "admin" && context.actor.role !== "superadmin") {
      throw redirect({ to: "/dashboard" });
    }

    return context.queryClient.ensureQueryData(
      context.trpc.user.list.queryOptions(deps)
    );
  },
  component: UsersPage,
});

const userRoleLabels = {
  superadmin: "Superadmin",
  admin: "Admin",
  user: "Usuário",
} as const satisfies Record<Role, string>;

const userFormSchema = createUserSchema.extend({
  role: roleSchema,
});
const userBanFormSchema = toggleUserBanSchema.safeExtend({
  banReason: z.string(),
});

type UserFormValues = z.infer<typeof userFormSchema>;

const emptyUsers: UserDto[] = [];

function isRole(value: string): value is Role {
  return ROLES.some((role) => role === value);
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

function getRoleChanges(actor: ActorContext, user: UserDto) {
  const target = {
    banned: user.banned,
    id: user.id,
    role: user.role,
  };
  return ROLES.filter(
    (role) =>
      role !== user.role &&
      canManageUser(actor, "set-role", target, role).allowed
  );
}

function formatCreatedDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function getBannedFilter(value: string): boolean | undefined {
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  return undefined;
}

function getBanActionLabel(isPending: boolean, isBanAction: boolean): string {
  if (isPending) {
    return "Processando...";
  }
  return isBanAction ? "Banir usuário" : "Desbanir usuário";
}

interface UserRoleControlProps {
  actor: ActorContext;
  isPending: boolean;
  onRoleChange: (input: { role: Role; userId: string }) => void;
  user: UserDto;
}

function UserRoleControl({
  actor,
  isPending,
  onRoleChange,
  user,
}: UserRoleControlProps) {
  const roleChanges = getRoleChanges(actor, user);
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const nextRole = ROLES.find((role) => role === event.currentTarget.value);
      if (
        nextRole &&
        nextRole !== user.role &&
        canManageUser(
          actor,
          "set-role",
          {
            banned: user.banned,
            id: user.id,
            role: user.role,
          },
          nextRole
        ).allowed
      ) {
        onRoleChange({ role: nextRole, userId: user.id });
      }
    },
    [actor, onRoleChange, user]
  );

  if (roleChanges.length === 0) {
    return <Badge variant="secondary">{userRoleLabels[user.role]}</Badge>;
  }

  return (
    <NativeSelect
      aria-label={`Alterar papel de ${user.name}`}
      className="min-w-32"
      disabled={isPending}
      onChange={handleChange}
      value={user.role}
    >
      <NativeSelectOption value={user.role}>
        {userRoleLabels[user.role]} (atual)
      </NativeSelectOption>
      {roleChanges.map((role) => (
        <NativeSelectOption key={role} value={role}>
          {userRoleLabels[role]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

interface UserBanActionProps {
  onBan: (user: UserDto) => void;
  user: UserDto;
}

function UserBanAction({ onBan, user }: UserBanActionProps) {
  const handleBan = useCallback(() => onBan(user), [onBan, user]);

  return (
    <Button
      onClick={handleBan}
      size="sm"
      type="button"
      variant={user.banned ? "outline" : "destructive"}
    >
      {user.banned ? "Desbanir" : "Banir"}
    </Button>
  );
}

interface UserBanReasonFieldProps {
  errors: Array<{ message?: string } | undefined>;
  name: string;
  onBlur: () => void;
  onValueChange: (value: string) => void;
  value: string;
}

function UserBanReasonField({
  errors,
  name,
  onBlur,
  onValueChange,
  value,
}: UserBanReasonFieldProps) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) =>
      onValueChange(event.currentTarget.value),
    [onValueChange]
  );
  const errorId = "user-ban-reason-error";

  return (
    <Field data-invalid={errors.length > 0}>
      <FieldLabel htmlFor="user-ban-reason">Motivo</FieldLabel>
      <Textarea
        aria-describedby={errors.length > 0 ? errorId : undefined}
        aria-invalid={errors.length > 0}
        id="user-ban-reason"
        maxLength={280}
        name={name}
        onBlur={onBlur}
        onChange={handleChange}
        value={value}
      />
      {errors.length > 0 ? <FieldError errors={errors} id={errorId} /> : null}
    </Field>
  );
}

function UsersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { actor, queryClient, trpc } = Route.useRouteContext();
  const usersQuery = useQuery({
    ...trpc.user.list.queryOptions(search),
    placeholderData: keepPreviousData,
  });
  const users = usersQuery.data?.items ?? emptyUsers;
  const total = usersQuery.data?.total ?? 0;
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createFormInstance, setCreateFormInstance] = useState(0);
  const [banTarget, setBanTarget] = useState<UserDto | null>(null);

  const updateFilters = useCallback(
    (updates: Partial<UsersFilterInput>) => {
      void navigate({
        replace: true,
        search: (previous) => ({
          ...previous,
          ...updates,
          page: 1,
        }),
      });
    },
    [navigate]
  );

  const invalidateUserQueries = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: trpc.user.list.queryKey(),
    });
  }, [queryClient, trpc]);

  const createUserMutation = useMutation(
    trpc.user.create.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async () => {
        await invalidateUserQueries();
        setCreateDialogOpen(false);
        toast.success("Usuário criado.");
      },
    })
  );
  const setRoleMutation = useMutation(
    trpc.user.setRole.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async () => {
        await invalidateUserQueries();
        toast.success("Papel do usuário atualizado.");
      },
    })
  );
  const toggleBanMutation = useMutation(
    trpc.user.toggleBan.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: async (_user, variables) => {
        await invalidateUserQueries();
        setBanTarget(null);
        toast.success(
          variables.banned ? "Usuário banido." : "Banimento removido."
        );
      },
    })
  );

  const openCreateDialog = useCallback(() => {
    setCreateFormInstance((current) => current + 1);
    setCreateDialogOpen(true);
  }, []);

  const banForm = useForm({
    defaultValues: {
      banReason: "",
      banned: true,
      userId: "",
    },
    validationLogic: revalidateLogic({
      mode: "blur",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: userBanFormSchema,
    },
    onSubmit: ({ value }) => {
      try {
        toggleBanMutation.mutate(toggleUserBanSchema.parse(value));
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Não foi possível validar a ação."
        );
      }
    },
  });
  const handleBanSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      event.stopPropagation();
      await banForm.handleSubmit();
    },
    [banForm]
  );

  const openBanDialog = useCallback(
    (user: UserDto) => {
      banForm.reset();
      banForm.setFieldValue("userId", user.id);
      banForm.setFieldValue("banned", !user.banned);
      setBanTarget(user);
    },
    [banForm]
  );
  const handleRoleChange = useCallback(
    (input: { role: Role; userId: string }) => setRoleMutation.mutate(input),
    [setRoleMutation]
  );

  const columns = useMemo<ColumnDef<DataTableFeatures, UserDto>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Nome" />
        ),
        cell: ({ row }) => row.original.name.trim() || "—",
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="E-mail" />
        ),
      },
      {
        accessorKey: "role",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Papel" />
        ),
        cell: ({ row }) => (
          <UserRoleControl
            actor={actor}
            isPending={setRoleMutation.isPending}
            onRoleChange={handleRoleChange}
            user={row.original}
          />
        ),
      },
      {
        accessorKey: "emailVerified",
        header: "E-mail",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant={row.original.emailVerified ? "secondary" : "outline"}>
            {row.original.emailVerified ? "Verificado" : "Pendente"}
          </Badge>
        ),
      },
      {
        accessorKey: "banned",
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant={row.original.banned ? "destructive" : "secondary"}>
            {row.original.banned ? "Banido" : "Ativo"}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Criado em" />
        ),
        cell: ({ row }) => formatCreatedDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const user = row.original;
          const canBan = canManageUser(actor, "ban", {
            banned: user.banned,
            id: user.id,
            role: user.role,
          }).allowed;

          return canBan ? (
            <UserBanAction onBan={openBanDialog} user={user} />
          ) : (
            "—"
          );
        },
      },
    ],
    [actor, handleRoleChange, openBanDialog, setRoleMutation.isPending]
  );

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: users,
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

      const sortBy = usersFilterSchema.shape.sortBy.safeParse(sort.id);
      if (!sortBy.success) {
        return;
      }

      updateFilters({
        sortBy: sortBy.data,
        sortDir: sort.desc ? "desc" : "asc",
      });
    },
  });

  const createRoles = ROLES.filter(
    (role) => canManageUser(actor, "create", undefined, role).allowed
  );
  const roleFilterOptions = [
    { label: "Todos os papéis", value: "" },
    ...ROLES.map((role) => ({
      label: userRoleLabels[role],
      value: role,
    })),
  ];
  const authorizationMatrixRows = RESOURCES.map((resource) => ({
    permissions: Object.fromEntries(
      ROLES.map((role) => [role, ROLE_PERMISSIONS[role][resource] ?? []])
    ),
    resource,
  }));
  const bannedFilterValue =
    search.banned === undefined ? "" : String(search.banned);
  const isBanAction = banTarget !== null && !banTarget.banned;
  const handleSearchChange = useCallback(
    (value: string) => updateFilters({ q: value || undefined }),
    [updateFilters]
  );
  const handleRoleFilterChange = useCallback(
    (value: string) =>
      updateFilters({ role: isRole(value) ? value : undefined }),
    [updateFilters]
  );
  const handleBannedFilterChange = useCallback(
    (value: string) => updateFilters({ banned: getBannedFilter(value) }),
    [updateFilters]
  );
  const handleCreateUser = useCallback(
    (values: UserFormValues) => {
      try {
        createUserMutation.mutate(createUserSchema.parse(values));
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Não foi possível validar os dados do usuário."
        );
      }
    },
    [createUserMutation]
  );
  const handleBanDialogOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setBanTarget(null);
    }
  }, []);

  return (
    <section className="space-y-6">
      <PageHeader01
        actions={
          <Button
            disabled={createRoles.length === 0}
            onClick={openCreateDialog}
            type="button"
          >
            <PlusIcon aria-hidden="true" data-icon="inline-start" />
            Novo usuário
          </Button>
        }
        description="Gerencie contas, papéis e acesso ao painel."
        title="Usuários"
      />

      <div className="border-border/60 bg-card flex flex-col gap-4 rounded-xl border p-4 shadow-sm">
        <DataTableToolbar
          onSearchChange={handleSearchChange}
          searchLabel="Buscar por nome ou e-mail"
          searchPlaceholder="Digite para buscar..."
          searchValue={search.q ?? ""}
        >
          <SelectField01
            id="user-role-filter"
            isInvalid={false}
            label="Papel"
            onValueChange={handleRoleFilterChange}
            options={roleFilterOptions}
            value={search.role ?? ""}
          />
          <SelectField01
            id="user-status-filter"
            isInvalid={false}
            label="Status"
            onValueChange={handleBannedFilterChange}
            options={[
              { label: "Todos os status", value: "" },
              { label: "Ativos", value: "false" },
              { label: "Banidos", value: "true" },
            ]}
            value={bannedFilterValue}
          />
        </DataTableToolbar>

        <DataTable
          caption="Lista de usuários"
          emptyMessage="Nenhum usuário corresponde aos filtros."
          errorMessage={
            usersQuery.isError
              ? "Não foi possível carregar os usuários. Tente novamente."
              : undefined
          }
          isLoading={usersQuery.isPending}
          table={table}
          tableClassName="min-w-[60rem]"
        />
        <DataTablePagination table={table} total={total} />
      </div>

      <AuthorizationMatrix
        actionLabels={{
          ban: "Banir",
          create: "Criar",
          delete: "Excluir",
          impersonate: "Personificar",
          list: "Listar",
          lock: "Bloquear",
          read: "Ler",
          "read-global": "Ler global",
          revoke: "Revogar",
          "set-password": "Alterar senha",
          "set-role": "Alterar papel",
          update: "Atualizar",
        }}
        resourceLabels={{
          dashboard: "Dashboard",
          session: "Sessões",
          task: "Tarefas",
          user: "Usuários",
        }}
        roleLabels={userRoleLabels}
        roles={ROLES}
        rows={authorizationMatrixRows}
      />

      <UserFormDialog
        createRoles={createRoles}
        isOpen={createDialogOpen}
        isSubmitting={createUserMutation.isPending}
        key={createFormInstance}
        onOpenChange={setCreateDialogOpen}
        onSave={handleCreateUser}
      />

      <AlertDialog
        onOpenChange={handleBanDialogOpenChange}
        open={banTarget !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isBanAction ? "Banir usuário?" : "Desbanir usuário?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isBanAction
                ? `A conta de ${banTarget?.name ?? "este usuário"} perderá acesso ao painel.`
                : `A conta de ${banTarget?.name ?? "este usuário"} poderá acessar o painel novamente.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <form onSubmit={handleBanSubmit}>
            {isBanAction ? (
              <banForm.Field name="banReason">
                {(field) => (
                  <UserBanReasonField
                    errors={field.state.meta.errors.map((error) => ({
                      message: error?.message,
                    }))}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    value={field.state.value}
                  />
                )}
              </banForm.Field>
            ) : null}
            <AlertDialogFooter className="mt-4">
              <AlertDialogCancel disabled={toggleBanMutation.isPending}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={toggleBanMutation.isPending}
                type="submit"
                variant={isBanAction ? "destructive" : "default"}
              >
                {getBanActionLabel(toggleBanMutation.isPending, isBanAction)}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

interface UserFormDialogProps {
  createRoles: Role[];
  isOpen: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: UserFormValues) => void;
}

function UserFormDialog({
  createRoles,
  isOpen,
  isSubmitting,
  onOpenChange,
  onSave,
}: UserFormDialogProps) {
  const form = useForm({
    defaultValues: {
      email: "",
      name: "",
      password: "",
      role: createRoles[0] ?? "user",
    },
    validationLogic: revalidateLogic({
      mode: "blur",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: userFormSchema,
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
      <DialogContent className="max-h-[90svh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo usuário</DialogTitle>
          <DialogDescription>
            Crie uma conta com o menor nível de acesso necessário.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <form.Field name="name">
              {(field) => (
                <FormField01
                  autoComplete="name"
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="new-user-name"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Nome"
                  maxLength={120}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="email">
              {(field) => (
                <FormField01
                  autoCapitalize="none"
                  autoComplete="email"
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="new-user-email"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="E-mail"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  required
                  type="email"
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="password">
              {(field) => (
                <PasswordField01
                  autoComplete="new-password"
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="new-user-password"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Senha"
                  maxLength={MAX_PASSWORD_LENGTH}
                  minLength={MIN_PASSWORD_LENGTH}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
            <form.Field name="role">
              {(field) => (
                <SelectField01
                  disabled={createRoles.length <= 1}
                  errors={field.state.meta.errors.map((error) => ({
                    message: error?.message,
                  }))}
                  id="new-user-role"
                  isInvalid={field.state.meta.errors.length > 0}
                  label="Papel"
                  onBlur={field.handleBlur}
                  onValueChange={field.handleChange}
                  options={createRoles.map((role) => ({
                    label: userRoleLabels[role],
                    value: role,
                  }))}
                  required
                  value={field.state.value}
                />
              )}
            </form.Field>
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
              {isSubmitting ? "Criando..." : "Criar usuário"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
