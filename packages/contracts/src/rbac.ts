import { z } from "zod";

export const ROLES = ["superadmin", "admin", "user"] as const;
export type Role = (typeof ROLES)[number];

export const roleSchema = z.enum(ROLES, { message: "Papel inválido." });

/**
 * Nível hierárquico usado pelas regras ABAC de gestão de usuários:
 * um ator só gerencia alvos estritamente abaixo do próprio nível.
 */
export const ROLE_LEVEL = {
  user: 1,
  admin: 2,
  superadmin: 3,
} as const satisfies Record<Role, number>;

export const USER_ACTIONS = [
  "create",
  "list",
  "set-role",
  "ban",
  "impersonate",
  "delete",
  "set-password",
] as const;
export type UserAdminAction = (typeof USER_ACTIONS)[number];

export const SESSION_ACTIONS = ["list", "revoke", "delete"] as const;
export type SessionAction = (typeof SESSION_ACTIONS)[number];

export const TASK_ACTIONS = [
  "create",
  "read",
  "update",
  "delete",
  "assign",
  "lock",
] as const;
export type TaskAction = (typeof TASK_ACTIONS)[number];

export const DASHBOARD_ACTIONS = ["read", "read-global"] as const;
export type DashboardAction = (typeof DASHBOARD_ACTIONS)[number];

/**
 * Recursos e ações declarados como `statement` do `createAccessControl`
 * do Better Auth. `user` e `session` seguem o `defaultStatements` do plugin
 * `admin`; `task` e `dashboard` são específicos deste boilerplate.
 */
export const STATEMENTS = {
  user: USER_ACTIONS,
  session: SESSION_ACTIONS,
  task: TASK_ACTIONS,
  dashboard: DASHBOARD_ACTIONS,
} as const;

export type Resource = keyof typeof STATEMENTS;
export const RESOURCES = Object.keys(STATEMENTS) as Resource[];

/** Conjunto de permissões por recurso; cada recurso é opcional. */
export type Permission = {
  readonly [R in Resource]?: readonly (typeof STATEMENTS)[R][number][];
};

export const ROLE_PERMISSIONS: Record<Role, Permission> = {
  superadmin: {
    user: USER_ACTIONS,
    session: SESSION_ACTIONS,
    task: TASK_ACTIONS,
    dashboard: DASHBOARD_ACTIONS,
  },
  admin: {
    user: ["create", "list", "set-role", "ban", "set-password"],
    session: ["list", "revoke"],
    task: ["create", "read", "update", "delete", "assign", "lock"],
    dashboard: ["read", "read-global"],
  },
  user: {
    task: ["create", "read", "update", "delete"],
    dashboard: ["read"],
  },
};

/**
 * Verifica se o papel concede **todas** as ações pedidas. Usado como
 * middleware RBAC e também como primeira barreira dentro dos avaliadores
 * ABAC (defesa em profundidade).
 */
export function hasPermission(role: Role, required: Permission): boolean {
  const granted = ROLE_PERMISSIONS[role];

  for (const resource of RESOURCES) {
    const requiredActions = required[resource];
    if (!requiredActions || requiredActions.length === 0) {
      continue;
    }

    const grantedActions: readonly string[] = granted[resource] ?? [];
    for (const action of requiredActions) {
      if (!grantedActions.includes(action)) {
        return false;
      }
    }
  }

  return true;
}

export function hasRoleAtLeast(role: Role, minimum: Role): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL[minimum];
}
