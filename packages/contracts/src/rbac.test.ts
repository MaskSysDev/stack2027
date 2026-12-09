import { describe, expect, it } from "vitest";
import { hasPermission, hasRoleAtLeast, STATEMENTS } from "./rbac";

describe("rbac", () => {
  it("concede ao superadmin todas as ações declaradas em todos os recursos", () => {
    for (const action of STATEMENTS.user) {
      expect(hasPermission("superadmin", { user: [action] })).toBe(true);
    }
    for (const action of STATEMENTS.session) {
      expect(hasPermission("superadmin", { session: [action] })).toBe(true);
    }
    for (const action of STATEMENTS.task) {
      expect(hasPermission("superadmin", { task: [action] })).toBe(true);
    }
    for (const action of STATEMENTS.dashboard) {
      expect(hasPermission("superadmin", { dashboard: [action] })).toBe(true);
    }
  });

  it("limita o admin às ações administrativas sem impersonate/delete", () => {
    expect(
      hasPermission("admin", {
        user: ["create", "list", "set-role", "ban", "set-password"],
      })
    ).toBe(true);
    expect(hasPermission("admin", { user: ["impersonate"] })).toBe(false);
    expect(hasPermission("admin", { user: ["delete"] })).toBe(false);
    expect(hasPermission("admin", { session: ["list", "revoke"] })).toBe(true);
    expect(hasPermission("admin", { session: ["delete"] })).toBe(false);
    expect(hasPermission("admin", { task: ["lock", "assign", "delete"] })).toBe(
      true
    );
    expect(hasPermission("admin", { dashboard: ["read-global"] })).toBe(true);
  });

  it("limita o usuário comum às próprias tarefas e ao dashboard básico", () => {
    expect(
      hasPermission("user", { task: ["create", "read", "update", "delete"] })
    ).toBe(true);
    expect(hasPermission("user", { task: ["assign"] })).toBe(false);
    expect(hasPermission("user", { task: ["lock"] })).toBe(false);
    expect(hasPermission("user", { dashboard: ["read"] })).toBe(true);
    expect(hasPermission("user", { dashboard: ["read-global"] })).toBe(false);
    expect(hasPermission("user", { user: ["list"] })).toBe(false);
    expect(hasPermission("user", { session: ["list"] })).toBe(false);
  });

  it("nega quando qualquer ação pedida está fora da matriz", () => {
    expect(hasPermission("admin", { task: ["read", "lock", "assign"] })).toBe(
      true
    );
    expect(hasPermission("admin", { user: ["list", "delete"] })).toBe(false);
    expect(hasPermission("user", { task: ["read", "lock"] })).toBe(false);
  });

  it("considera permissões vazias como aprovadas", () => {
    expect(hasPermission("user", {})).toBe(true);
    expect(hasPermission("user", { task: [] })).toBe(true);
  });

  it("respeita a hierarquia de papéis", () => {
    expect(hasRoleAtLeast("superadmin", "admin")).toBe(true);
    expect(hasRoleAtLeast("admin", "admin")).toBe(true);
    expect(hasRoleAtLeast("admin", "superadmin")).toBe(false);
    expect(hasRoleAtLeast("user", "admin")).toBe(false);
  });
});
