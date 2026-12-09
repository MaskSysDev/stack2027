import { STATEMENTS } from "@stack2027/contracts/rbac";
import { createAccessControl } from "better-auth/plugins/access";

const statements = {
  user: STATEMENTS.user,
  session: STATEMENTS.session,
  task: STATEMENTS.task,
  dashboard: STATEMENTS.dashboard,
} as const;

export const ac = createAccessControl(statements);

export const superadminRole = ac.newRole({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
  ],
  session: ["list", "revoke", "delete"],
  task: ["create", "read", "update", "delete", "assign", "lock"],
  dashboard: ["read", "read-global"],
});

export const adminRole = ac.newRole({
  user: ["create", "list", "set-role", "ban", "set-password"],
  session: ["list", "revoke"],
  task: ["create", "read", "update", "delete", "assign", "lock"],
  dashboard: ["read", "read-global"],
});

export const userRole = ac.newRole({
  task: ["create", "read", "update", "delete"],
  dashboard: ["read"],
});

export const roles = {
  superadmin: superadminRole,
  admin: adminRole,
  user: userRole,
};
