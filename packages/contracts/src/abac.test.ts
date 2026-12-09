import { describe, expect, it } from "vitest";
import type {
  ActorContext,
  SessionTargetAttributes,
  TaskResourceAttributes,
  UserTargetAttributes,
} from "./abac";
import { canAccessTask, canManageSession, canManageUser } from "./abac";
import { ERROR_CODES } from "./errors";

function actor(overrides: Partial<ActorContext> = {}): ActorContext {
  return {
    id: "user-a",
    role: "user",
    banned: false,
    emailVerified: true,
    ...overrides,
  };
}

function task(
  overrides: Partial<TaskResourceAttributes> = {}
): TaskResourceAttributes {
  return {
    id: "task-1",
    ownerId: "user-a",
    assigneeId: null,
    status: "todo",
    visibility: "private",
    isLocked: false,
    ownerRole: "user",
    ...overrides,
  };
}

function target(
  overrides: Partial<UserTargetAttributes> = {}
): UserTargetAttributes {
  return { id: "user-b", role: "user", banned: false, ...overrides };
}

function sessionTarget(
  overrides: Partial<SessionTargetAttributes> = {}
): SessionTargetAttributes {
  return {
    id: "session-b",
    ownerId: "user-b",
    ownerRole: "user",
    ...overrides,
  };
}

describe("canAccessTask", () => {
  it("nega qualquer ação para conta banida", () => {
    const decision = canAccessTask(actor({ banned: true }), "read", task());

    expect(decision.allowed).toBe(false);
    expect(decision.allowed ? null : decision.code).toBe(ERROR_CODES.FORBIDDEN);
  });

  it("permite ao usuário ler a própria tarefa e a tarefa atribuída a ele", () => {
    expect(canAccessTask(actor(), "read", task()).allowed).toBe(true);
    expect(
      canAccessTask(actor(), "read", task({ assigneeId: "user-a" })).allowed
    ).toBe(true);
  });

  it("nega ao usuário ler tarefa privada de terceiros e permite quando é da equipe", () => {
    expect(
      canAccessTask(actor(), "read", task({ ownerId: "user-b" })).allowed
    ).toBe(false);
    expect(
      canAccessTask(
        actor(),
        "read",
        task({ ownerId: "user-b", visibility: "team" })
      ).allowed
    ).toBe(true);
  });

  it("permite a admin e superadmin lerem qualquer tarefa", () => {
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "read",
        task({ ownerId: "user-b" })
      ).allowed
    ).toBe(true);
    expect(
      canAccessTask(
        actor({ role: "superadmin" }),
        "read",
        task({ ownerId: "user-b", isLocked: true })
      ).allowed
    ).toBe(true);
  });

  it("permite criar tarefa, mas retorna NOT_FOUND sem recurso para read/update/delete", () => {
    expect(canAccessTask(actor(), "create").allowed).toBe(true);

    const decision = canAccessTask(actor(), "update");
    expect(decision.allowed).toBe(false);
    expect(decision.allowed ? null : decision.code).toBe(ERROR_CODES.NOT_FOUND);
  });

  it("aplica as regras de update do usuário comum", () => {
    expect(canAccessTask(actor(), "update", task()).allowed).toBe(true);
    expect(
      canAccessTask(actor(), "update", task({ assigneeId: "user-a" })).allowed
    ).toBe(true);
    expect(
      canAccessTask(actor(), "update", task({ ownerId: "user-b" })).allowed
    ).toBe(false);
    expect(
      canAccessTask(actor(), "update", task({ isLocked: true })).allowed
    ).toBe(false);
  });

  it("aplica as regras de update do admin, protegendo tarefas de superadmin e travadas", () => {
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "update",
        task({ ownerId: "user-b" })
      ).allowed
    ).toBe(true);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "update",
        task({ ownerId: "user-b", isLocked: true })
      ).allowed
    ).toBe(false);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "update",
        task({ ownerId: "user-a", isLocked: true })
      ).allowed
    ).toBe(true);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "update",
        task({ ownerRole: "superadmin" })
      ).allowed
    ).toBe(false);
  });

  it("permite ao superadmin atualizar tarefa travada de qualquer dono", () => {
    expect(
      canAccessTask(
        actor({ role: "superadmin" }),
        "update",
        task({ ownerId: "user-b", isLocked: true, ownerRole: "superadmin" })
      ).allowed
    ).toBe(true);
  });

  it("aplica as regras de delete por papel", () => {
    expect(canAccessTask(actor(), "delete", task()).allowed).toBe(true);
    expect(
      canAccessTask(
        actor(),
        "delete",
        task({ assigneeId: "user-a", ownerId: "user-b" })
      ).allowed
    ).toBe(false);
    expect(
      canAccessTask(actor(), "delete", task({ isLocked: true })).allowed
    ).toBe(false);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "delete",
        task({ ownerRole: "superadmin" })
      ).allowed
    ).toBe(false);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "delete",
        task({ ownerId: "user-b" })
      ).allowed
    ).toBe(true);
  });

  it("restringe lock/assign a admin e superadmin e protege tarefas de superadmin", () => {
    expect(canAccessTask(actor(), "lock", task()).allowed).toBe(false);
    expect(canAccessTask(actor(), "assign", task()).allowed).toBe(false);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "lock",
        task({ ownerId: "user-b" })
      ).allowed
    ).toBe(true);
    expect(
      canAccessTask(
        actor({ role: "admin" }),
        "lock",
        task({ ownerRole: "superadmin" })
      ).allowed
    ).toBe(false);
    expect(
      canAccessTask(
        actor({ role: "superadmin" }),
        "assign",
        task({ ownerRole: "superadmin" })
      ).allowed
    ).toBe(true);
  });
});

describe("canManageUser", () => {
  it("nega listagem de usuários ao papel user", () => {
    const decision = canManageUser(actor(), "list");

    expect(decision.allowed).toBe(false);
    expect(decision.allowed ? null : decision.code).toBe(ERROR_CODES.FORBIDDEN);
  });

  it("nega ações para conta banida", () => {
    expect(
      canManageUser(actor({ role: "superadmin", banned: true }), "list").allowed
    ).toBe(false);
  });

  it("restringe criação ao papel permitido e exige superadmin para papéis elevados", () => {
    expect(
      canManageUser(actor({ role: "admin" }), "create", undefined, "user")
        .allowed
    ).toBe(true);
    expect(
      canManageUser(actor({ role: "admin" }), "create", undefined, "admin")
        .allowed
    ).toBe(false);
    expect(
      canManageUser(actor({ role: "superadmin" }), "create", undefined, "admin")
        .allowed
    ).toBe(true);
    expect(
      canManageUser(
        actor({ role: "superadmin" }),
        "create",
        undefined,
        "superadmin"
      ).allowed
    ).toBe(true);
  });

  it("impede banir ou excluir a própria conta", () => {
    const self = actor({ role: "superadmin" });

    expect(
      canManageUser(self, "ban", target({ id: self.id, role: "user" })).allowed
    ).toBe(false);
    expect(
      canManageUser(self, "delete", target({ id: self.id, role: "user" }))
        .allowed
    ).toBe(false);
  });

  it("impõe hierarquia estrita entre papéis", () => {
    expect(
      canManageUser(actor({ role: "admin" }), "ban", target({ role: "admin" }))
        .allowed
    ).toBe(false);
    expect(
      canManageUser(
        actor({ role: "admin" }),
        "ban",
        target({ role: "superadmin" })
      ).allowed
    ).toBe(false);
    expect(
      canManageUser(actor({ role: "admin" }), "ban", target({ role: "user" }))
        .allowed
    ).toBe(true);
    expect(
      canManageUser(
        actor({ role: "superadmin" }),
        "delete",
        target({ role: "admin" })
      ).allowed
    ).toBe(true);
  });

  it("nega ao admin promover alguém e permite ao superadmin", () => {
    const userTarget = target({ role: "user" });

    expect(
      canManageUser(actor({ role: "admin" }), "set-role", userTarget, "admin")
        .allowed
    ).toBe(false);
    expect(
      canManageUser(actor({ role: "admin" }), "set-role", userTarget, "user")
        .allowed
    ).toBe(true);
    expect(
      canManageUser(
        actor({ role: "superadmin" }),
        "set-role",
        userTarget,
        "admin"
      ).allowed
    ).toBe(true);
  });

  it("exige papel de destino no set-role", () => {
    const decision = canManageUser(
      actor({ role: "superadmin" }),
      "set-role",
      target()
    );

    expect(decision.allowed).toBe(false);
    expect(decision.allowed ? null : decision.code).toBe(
      ERROR_CODES.VALIDATION_ERROR
    );
  });

  it("nega set-password para alvo de mesmo nível e permite para nível inferior", () => {
    expect(
      canManageUser(
        actor({ role: "admin" }),
        "set-password",
        target({ role: "admin" })
      ).allowed
    ).toBe(false);
    expect(
      canManageUser(
        actor({ role: "admin" }),
        "set-password",
        target({ role: "user" })
      ).allowed
    ).toBe(true);
  });

  it("retorna NOT_FOUND quando a ação exige alvo e ele não foi informado", () => {
    const decision = canManageUser(actor({ role: "admin" }), "ban");

    expect(decision.allowed).toBe(false);
    expect(decision.allowed ? null : decision.code).toBe(ERROR_CODES.NOT_FOUND);
  });
});

describe("canManageSession", () => {
  it("nega sessões a usuário comum", () => {
    expect(canManageSession(actor(), "list").allowed).toBe(false);
  });

  it("permite admin listar sessões e revogar a própria sessão", () => {
    expect(canManageSession(actor({ role: "admin" }), "list").allowed).toBe(
      true
    );
    expect(
      canManageSession(
        actor({ role: "admin" }),
        "revoke",
        sessionTarget({ ownerId: "user-a" })
      ).allowed
    ).toBe(true);
  });

  it("aplica hierarquia ao revogar sessão de terceiros", () => {
    expect(
      canManageSession(
        actor({ role: "admin" }),
        "revoke",
        sessionTarget({ ownerRole: "admin" })
      ).allowed
    ).toBe(false);
    expect(
      canManageSession(
        actor({ role: "admin" }),
        "revoke",
        sessionTarget({ ownerRole: "superadmin" })
      ).allowed
    ).toBe(false);
    expect(
      canManageSession(
        actor({ role: "superadmin" }),
        "revoke",
        sessionTarget({ ownerRole: "admin" })
      ).allowed
    ).toBe(true);
  });

  it("impede conta banida e exige alvo para revoke/delete", () => {
    expect(
      canManageSession(
        actor({ role: "superadmin", banned: true }),
        "revoke",
        sessionTarget()
      ).allowed
    ).toBe(false);

    const missing = canManageSession(actor({ role: "superadmin" }), "delete");
    expect(missing.allowed).toBe(false);
    expect(missing.allowed ? null : missing.code).toBe(ERROR_CODES.NOT_FOUND);
  });

  it("impede a exclusão da própria sessão atual", () => {
    expect(
      canManageSession(
        actor({ role: "superadmin" }),
        "delete",
        sessionTarget({ ownerId: "user-a", ownerRole: "superadmin" })
      ).allowed
    ).toBe(false);
  });
});
