import type { ErrorCode } from "./errors";
import { ERROR_CODES, ERROR_MESSAGES } from "./errors";
import type { Role, SessionAction, TaskAction, UserAdminAction } from "./rbac";
import { hasPermission, ROLE_LEVEL } from "./rbac";
import type { TaskStatus, TaskVisibility } from "./tasks";

/** Identidade mínima do ator usada pelas regras de autorização. */
export interface ActorContext {
  banned: boolean;
  emailVerified: boolean;
  id: string;
  role: Role;
  scope?: {
    organizationId?: string;
    storeId?: string;
    unitId?: string;
  };
}

/**
 * Atributos necessários para decidir acesso a uma tarefa. `ownerRole` vem do
 * join com `user` e é o que impede um `admin` de sobrescrever tarefas de um
 * `superadmin`.
 */
export interface TaskResourceAttributes {
  assigneeId: string | null;
  id: string;
  isLocked: boolean;
  ownerId: string;
  ownerRole?: Role;
  status: TaskStatus;
  visibility: TaskVisibility;
}

export interface UserTargetAttributes {
  banned: boolean;
  id: string;
  role: Role;
}

export interface SessionTargetAttributes {
  id: string;
  ownerId: string;
  ownerRole: Role;
}

export type PolicyDecision =
  | { allowed: true }
  | { allowed: false; code: ErrorCode; message: string };

function allow(): PolicyDecision {
  return { allowed: true };
}

function deny(
  code: ErrorCode,
  message: string = ERROR_MESSAGES[code]
): PolicyDecision {
  return { allowed: false, code, message };
}

function canReadTask(
  actor: ActorContext,
  task: TaskResourceAttributes
): PolicyDecision {
  if (actor.role !== "user") {
    return allow();
  }

  const { ownerId, assigneeId, visibility } = task;
  const isOwner = ownerId === actor.id;
  const isAssignee = assigneeId === actor.id;

  if (isOwner || isAssignee || visibility === "team") {
    return allow();
  }

  return deny(
    ERROR_CODES.FORBIDDEN,
    "Você só pode acessar tarefas próprias, atribuídas a você ou marcadas como da equipe."
  );
}

function canUpdateTask(
  actor: ActorContext,
  task: TaskResourceAttributes
): PolicyDecision {
  const { ownerId, assigneeId, isLocked, ownerRole } = task;

  if (actor.role === "superadmin") {
    return allow();
  }

  if (actor.role === "admin") {
    if (ownerRole === "superadmin") {
      return deny(
        ERROR_CODES.FORBIDDEN,
        "Tarefas de um superadmin só podem ser alteradas por um superadmin."
      );
    }

    if (isLocked && ownerId !== actor.id) {
      return deny(ERROR_CODES.FORBIDDEN, "Tarefa bloqueada.");
    }

    return allow();
  }

  if (ownerId !== actor.id && assigneeId !== actor.id) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Você só pode alterar tarefas próprias ou atribuídas a você."
    );
  }

  if (isLocked) {
    return deny(ERROR_CODES.FORBIDDEN, "Tarefa bloqueada.");
  }

  return allow();
}

function canDeleteTask(
  actor: ActorContext,
  task: TaskResourceAttributes
): PolicyDecision {
  const { ownerId, isLocked, ownerRole } = task;

  if (actor.role === "superadmin") {
    return allow();
  }

  if (actor.role === "admin") {
    if (ownerRole === "superadmin") {
      return deny(
        ERROR_CODES.FORBIDDEN,
        "Tarefas de um superadmin só podem ser excluídas por um superadmin."
      );
    }

    if (isLocked && ownerId !== actor.id) {
      return deny(ERROR_CODES.FORBIDDEN, "Tarefa bloqueada.");
    }

    return allow();
  }

  if (ownerId !== actor.id) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Você só pode excluir tarefas das quais é dono."
    );
  }

  if (isLocked) {
    return deny(ERROR_CODES.FORBIDDEN, "Tarefa bloqueada.");
  }

  return allow();
}

function canManageTaskFlags(
  actor: ActorContext,
  task: TaskResourceAttributes
): PolicyDecision {
  if (actor.role === "superadmin") {
    return allow();
  }

  if (task.ownerRole === "superadmin") {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Tarefas de um superadmin só podem ser gerenciadas por um superadmin."
    );
  }

  return allow();
}

/**
 * Decide se o ator pode executar `action` sobre `task`.
 *
 * A verificação RBAC acontece primeiro (defesa em profundidade), seguida das
 * regras ABAC. Para `create` não existe recurso ainda: o handler força
 * `ownerId = actor.id`. Sem `task`, ações de leitura/escrita retornam
 * `NOT_FOUND` para não vazar existência.
 */
export function canAccessTask(
  actor: ActorContext,
  action: TaskAction,
  task?: TaskResourceAttributes
): PolicyDecision {
  if (actor.banned) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Conta banida. Entre em contato com um administrador."
    );
  }

  if (!hasPermission(actor.role, { task: [action] })) {
    return deny(ERROR_CODES.FORBIDDEN);
  }

  if (action === "create") {
    return allow();
  }

  if (!task) {
    return deny(ERROR_CODES.NOT_FOUND, "Tarefa não encontrada.");
  }

  switch (action) {
    case "read":
      return canReadTask(actor, task);
    case "update":
      return canUpdateTask(actor, task);
    case "delete":
      return canDeleteTask(actor, task);
    case "assign":
    case "lock":
      return canManageTaskFlags(actor, task);
    default:
      return deny(ERROR_CODES.FORBIDDEN);
  }
}

/**
 * Decide se o ator pode executar uma ação administrativa de usuário.
 *
 * Regras: RBAC por papel, hierarquia estrita (`ROLE_LEVEL`), proibição de
 * autobanimento/autoexclusão e promoção para `admin`/`superadmin` restrita ao
 * `superadmin`. `list` e `create` não recebem alvo; em `create`, `nextRole`
 * define o papel da conta a ser criada.
 */
export function canManageUser(
  actor: ActorContext,
  action: UserAdminAction,
  target?: UserTargetAttributes,
  nextRole?: Role
): PolicyDecision {
  if (actor.banned) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Conta banida. Entre em contato com um administrador."
    );
  }

  if (!hasPermission(actor.role, { user: [action] })) {
    return deny(ERROR_CODES.FORBIDDEN);
  }

  if (action === "list") {
    return allow();
  }

  if (action === "create") {
    if (nextRole && nextRole !== "user" && actor.role !== "superadmin") {
      return deny(
        ERROR_CODES.FORBIDDEN,
        "Apenas um superadmin pode criar contas admin ou superadmin."
      );
    }

    return allow();
  }

  if (!target) {
    return deny(ERROR_CODES.NOT_FOUND, "Usuário não encontrado.");
  }

  if ((action === "ban" || action === "delete") && target.id === actor.id) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Você não pode executar esta ação na própria conta."
    );
  }

  if (ROLE_LEVEL[actor.role] <= ROLE_LEVEL[target.role]) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Você só pode gerenciar contas de nível hierárquico inferior."
    );
  }

  if (action === "set-role") {
    if (!nextRole) {
      return deny(ERROR_CODES.VALIDATION_ERROR, "Informe o papel de destino.");
    }

    if (nextRole !== "user" && actor.role !== "superadmin") {
      return deny(
        ERROR_CODES.FORBIDDEN,
        "Apenas um superadmin pode promover contas para admin ou superadmin."
      );
    }
  }

  return allow();
}

/**
 * Decide se o ator pode listar ou revogar uma sessão.
 *
 * Sessões próprias são permitidas para papéis que possuem a ação. Para sessões
 * de terceiros, aplica-se a hierarquia do proprietário e a conta banida não
 * possui autorização.
 */
export function canManageSession(
  actor: ActorContext,
  action: SessionAction,
  target?: SessionTargetAttributes
): PolicyDecision {
  if (actor.banned) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Conta banida. Entre em contato com um administrador."
    );
  }

  if (!hasPermission(actor.role, { session: [action] })) {
    return deny(ERROR_CODES.FORBIDDEN);
  }

  if (action === "list") {
    return allow();
  }

  if (!target) {
    return deny(ERROR_CODES.NOT_FOUND, "Sessão não encontrada.");
  }

  if (target.ownerId === actor.id) {
    return action === "delete"
      ? deny(
          ERROR_CODES.FORBIDDEN,
          "Você não pode excluir a própria sessão atual."
        )
      : allow();
  }

  if (ROLE_LEVEL[actor.role] <= ROLE_LEVEL[target.ownerRole]) {
    return deny(
      ERROR_CODES.FORBIDDEN,
      "Você só pode gerenciar sessões de usuários de nível hierárquico inferior."
    );
  }

  return allow();
}
