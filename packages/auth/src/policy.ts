import type {
  ActorContext,
  SessionTargetAttributes,
  TaskResourceAttributes,
  UserTargetAttributes,
} from "@stack2027/contracts/abac";
import {
  canAccessTask,
  canManageSession,
  canManageUser,
} from "@stack2027/contracts/abac";
import type { ErrorCode } from "@stack2027/contracts/errors";
import type {
  Role,
  SessionAction,
  TaskAction,
  UserAdminAction,
} from "@stack2027/contracts/rbac";
import type { Session } from "./server";

export class AuthorizationError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "AuthorizationError";
    this.code = code;
  }
}

/** Converte uma sessão Better Auth no contexto mínimo usado pelas políticas. */
export function toActorContext(session: Session): ActorContext {
  return {
    id: session.user.id,
    role: session.user.role as Role,
    banned: session.user.banned ?? false,
    emailVerified: session.user.emailVerified ?? false,
  };
}

function assertAllowed(decision: ReturnType<typeof canAccessTask>) {
  if (!decision.allowed) {
    throw new AuthorizationError(decision.code, decision.message);
  }
}

export function assertTaskPolicy(
  actor: ActorContext,
  action: TaskAction,
  task?: TaskResourceAttributes
) {
  assertAllowed(canAccessTask(actor, action, task));
}

export function assertUserAdminPolicy(
  actor: ActorContext,
  action: UserAdminAction,
  target?: UserTargetAttributes,
  nextRole?: Role
) {
  const decision = canManageUser(actor, action, target, nextRole);
  if (!decision.allowed) {
    throw new AuthorizationError(decision.code, decision.message);
  }
}

export function assertSessionPolicy(
  actor: ActorContext,
  action: SessionAction,
  target?: SessionTargetAttributes
) {
  const decision = canManageSession(actor, action, target);
  if (!decision.allowed) {
    throw new AuthorizationError(decision.code, decision.message);
  }
}
