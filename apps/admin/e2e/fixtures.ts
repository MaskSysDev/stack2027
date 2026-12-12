import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { createAuth } from "@stack2027/auth/server";
import type { Role } from "@stack2027/contracts/rbac";
import { createDb } from "@stack2027/db/client";
import { task } from "@stack2027/db/schema/tasks";

const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgres://postgres:password@localhost:5432/stack2027";
const FIXTURE_AUTH_SECRET = "e2e-fixture-secret-only-used-for-hashing-32c";
const APP_URL = "http://localhost:3002";

export const E2E_PASSWORD = "Password#2027!";

export interface E2EAccount {
  email: string;
  id: string;
  name: string;
  password: string;
  role: Role;
}

export interface GovernanceFixture {
  admin: E2EAccount;
  cleanup: () => Promise<void>;
  createTask: (input: {
    assigneeId?: string;
    isLocked?: boolean;
    ownerId: string;
    title: string;
    visibility?: "private" | "team";
  }) => Promise<string>;
  domain: string;
  peerAdmin: E2EAccount;
  revokeUserSessions: (userId: string) => Promise<void>;
  runId: string;
  superadmin: E2EAccount;
  userOne: E2EAccount;
  userTwo: E2EAccount;
}

export async function createGovernanceFixture(): Promise<GovernanceFixture> {
  const runId = randomUUID().slice(0, 8);
  const domain = `e2e-${runId}.example.test`;
  const db = createDb({ DATABASE_URL });
  const auth = createAuth(
    {
      BETTER_AUTH_SECRET: FIXTURE_AUTH_SECRET,
      BETTER_AUTH_URL: APP_URL,
      NODE_ENV: "test",
    },
    db
  );
  const userIds: string[] = [];

  async function seedAccount(
    prefix: string,
    name: string,
    role: Role
  ): Promise<E2EAccount> {
    const email = `${prefix}@${domain}`;
    const created = await auth.api.createUser({
      body: {
        email,
        name,
        password: E2E_PASSWORD,
        role,
      },
    });
    userIds.push(created.user.id);
    return {
      email,
      id: created.user.id,
      name,
      password: E2E_PASSWORD,
      role,
    };
  }

  await db.$client.query("SELECT 1");

  const superadmin = await seedAccount(
    "superadmin",
    `Superadmin ${runId}`,
    "superadmin"
  );
  const admin = await seedAccount("admin", `Admin ${runId}`, "admin");
  const peerAdmin = await seedAccount(
    "peer-admin",
    `Peer Admin ${runId}`,
    "admin"
  );
  const userOne = await seedAccount("user-one", `User One ${runId}`, "user");
  const userTwo = await seedAccount("user-two", `User Two ${runId}`, "user");

  return {
    admin,
    domain,
    peerAdmin,
    runId,
    superadmin,
    userOne,
    userTwo,
    async createTask(input) {
      const [created] = await db
        .insert(task)
        .values({
          assigneeId: input.assigneeId ?? null,
          isLocked: input.isLocked ?? false,
          ownerId: input.ownerId,
          priority: "medium",
          status: "todo",
          title: input.title,
          visibility: input.visibility ?? "private",
        })
        .returning({ id: task.id });
      if (!created) {
        throw new Error("Falha ao criar tarefa de fixture.");
      }
      return created.id;
    },
    async revokeUserSessions(userId) {
      await db.$client.query("DELETE FROM sessions WHERE user_id = $1", [
        userId,
      ]);
    },
    async cleanup() {
      if (userIds.length > 0) {
        await db.$client.query("DELETE FROM tasks WHERE owner_id = ANY($1)", [
          userIds,
        ]);
        await db.$client.query("DELETE FROM users WHERE id = ANY($1)", [
          userIds,
        ]);
      }
      await db.$client.query("DELETE FROM users WHERE email LIKE $1", [
        `%@${domain}`,
      ]);
      await db.$client.query(
        "DELETE FROM rate_limit WHERE key LIKE '%127.0.0.1%' OR key LIKE '%::1%' OR key LIKE '%10.27.1.%'"
      );
      await db.$client.end();
    },
  };
}

let loginIpCounter = 10;

export async function signInInPage(page: Page, account: E2EAccount) {
  loginIpCounter += 1;
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `10.27.1.${loginIpCounter}`,
  });
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL("**/dashboard");
}
