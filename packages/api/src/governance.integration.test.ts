import { randomUUID } from "node:crypto";
import { assertSessionPolicy, toActorContext } from "@stack2027/auth/policy";
import { createAuth } from "@stack2027/auth/server";
import type { Role } from "@stack2027/contracts/rbac";
import { createDb } from "@stack2027/db/client";
import { rateLimit, session, user } from "@stack2027/db/schema/auth";
import { task } from "@stack2027/db/schema/tasks";
import { TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { eq, inArray, like } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Context } from "./context";
import { appRouter } from "./routers/app";

const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgres://postgres:password@localhost:5432/stack2027";
const TEST_AUTH_SECRET = "test-only-governance-secret-minimum-32-chars";
const TEST_AUTH_URL = "http://localhost:3002";
const TEST_PASSWORD = "Password#2027!";

const runId = randomUUID().slice(0, 8);
const emailDomain = `gov-${runId}.example.test`;

interface SeededAccount {
  cookie: string;
  email: string;
  id: string;
  role: Role;
  token: string;
}

const db = createDb({ DATABASE_URL });
const auth = createAuth(
  {
    BETTER_AUTH_SECRET: TEST_AUTH_SECRET,
    BETTER_AUTH_URL: TEST_AUTH_URL,
    NODE_ENV: "test",
  },
  db
);

const createdUserIds: string[] = [];
let ipCounter = 10;

function nextClientIp(): string {
  ipCounter += 1;
  return `10.27.0.${ipCounter}`;
}

async function createContextFromHeaders(headers: Headers): Promise<Context> {
  const currentSession = await auth.api.getSession({ headers });
  return {
    actor: currentSession ? toActorContext(currentSession) : null,
    auth,
    db,
    requestHeaders: headers,
    session: currentSession,
  };
}

function callTrpcHttp(
  procedurePath: string,
  cookie?: string,
  input?: unknown
): Promise<Response> {
  const url = new URL(`${TEST_AUTH_URL}/api/trpc/${procedurePath}`);
  if (input !== undefined) {
    url.searchParams.set("input", JSON.stringify(input));
  }

  const headers = new Headers();
  if (cookie) {
    headers.set("cookie", cookie);
  }

  return fetchRequestHandler({
    req: new Request(url, { headers }),
    router: appRouter,
    createContext: ({ req }) => createContextFromHeaders(req.headers),
    endpoint: "/api/trpc",
  });
}

async function signInAndExtractCookie(
  email: string,
  password = TEST_PASSWORD
): Promise<{ cookie: string; token: string }> {
  const headers = new Headers({
    "content-type": "application/json",
    "x-forwarded-for": nextClientIp(),
  });
  const response = await auth.handler(
    new Request(`${TEST_AUTH_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email, password }),
    })
  );

  if (!response.ok) {
    throw new Error(`Falha ao autenticar ${email}: HTTP ${response.status}`);
  }

  const rawCookie = response.headers.get("set-cookie");
  if (!rawCookie) {
    throw new Error(`Sessão sem cookie para ${email}.`);
  }

  const [cookiePair] = rawCookie.split(";");
  if (!cookiePair) {
    throw new Error(`Cookie inválido para ${email}.`);
  }

  const payload = (await response.json()) as { token?: string };
  return {
    cookie: cookiePair,
    token: payload.token ?? "",
  };
}

async function createAccount(
  prefix: string,
  role: Role
): Promise<SeededAccount> {
  const email = `${prefix}@${emailDomain}`;
  const created = await auth.api.createUser({
    body: {
      email,
      name: `Teste ${prefix}`,
      password: TEST_PASSWORD,
      role,
    },
  });

  createdUserIds.push(created.user.id);
  const authSession = await signInAndExtractCookie(email);

  return {
    cookie: authSession.cookie,
    email,
    id: created.user.id,
    role,
    token: authSession.token,
  };
}

async function callerForCookie(cookie?: string) {
  const headers = new Headers();
  if (cookie) {
    headers.set("cookie", cookie);
  }
  const ctx = await createContextFromHeaders(headers);
  return appRouter.createCaller(ctx);
}

async function expectTrpcError(
  promise: Promise<unknown>,
  expectedCode: TRPCError["code"]
) {
  let caught: unknown;
  try {
    await promise;
  } catch (error) {
    caught = error;
  }

  expect(caught).toBeInstanceOf(TRPCError);
  expect((caught as TRPCError).code).toBe(expectedCode);
}

describe("governança RBAC/ABAC na API", () => {
  let superadminAccount: SeededAccount;
  let adminAccount: SeededAccount;
  let peerAdminAccount: SeededAccount;
  let userOneAccount: SeededAccount;
  let userTwoAccount: SeededAccount;

  beforeAll(async () => {
    await db.$client.query("SELECT 1");
    superadminAccount = await createAccount("superadmin", "superadmin");
    adminAccount = await createAccount("admin", "admin");
    peerAdminAccount = await createAccount("admin-peer", "admin");
    userOneAccount = await createAccount("user-one", "user");
    userTwoAccount = await createAccount("user-two", "user");
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await db.delete(task).where(inArray(task.ownerId, createdUserIds));
      await db.delete(user).where(inArray(user.id, createdUserIds));
    }
    await db.delete(user).where(like(user.email, `%@${emailDomain}`));
    await db.delete(rateLimit).where(like(rateLimit.key, "%10.27.0.%"));
    await db.$client.end();
  });

  it("rejeita chamadas anônimas com 401 UNAUTHORIZED", async () => {
    const anonCaller = await callerForCookie();

    await expectTrpcError(anonCaller.me(), "UNAUTHORIZED");
    await expectTrpcError(anonCaller.user.list({}), "UNAUTHORIZED");
    await expectTrpcError(anonCaller.task.list({}), "UNAUTHORIZED");

    const meResponse = await callTrpcHttp("me");
    const usersResponse = await callTrpcHttp("user.list", undefined, {});
    expect(meResponse.status).toBe(401);
    expect(usersResponse.status).toBe(401);
  });

  it("bloqueia operações administrativas para usuário comum com 403 FORBIDDEN", async () => {
    const userCaller = await callerForCookie(userOneAccount.cookie);

    await expectTrpcError(userCaller.user.list({}), "FORBIDDEN");
    await expectTrpcError(
      userCaller.user.create({
        email: `blocked-create@${emailDomain}`,
        name: "Bloqueado",
        password: TEST_PASSWORD,
        role: "user",
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      userCaller.user.setRole({ role: "admin", userId: userTwoAccount.id }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      userCaller.user.toggleBan({
        banned: true,
        banReason: "Não autorizado",
        userId: userTwoAccount.id,
      }),
      "FORBIDDEN"
    );

    const summary = await userCaller.dashboard.summary();
    expect(summary.global).toBeUndefined();

    const httpResponse = await callTrpcHttp(
      "user.list",
      userOneAccount.cookie,
      {}
    );
    expect(httpResponse.status).toBe(403);
  });

  it("impõe hierarquia em criação, promoção, rebaixamento e estado atual do banco", async () => {
    const adminCaller = await callerForCookie(adminAccount.cookie);
    const superadminCaller = await callerForCookie(superadminAccount.cookie);

    await expectTrpcError(
      adminCaller.user.create({
        email: `admin-elevated@${emailDomain}`,
        name: "Elevado",
        password: TEST_PASSWORD,
        role: "admin",
      }),
      "FORBIDDEN"
    );

    const createdTarget = await adminCaller.user.create({
      email: `managed-user@${emailDomain}`,
      name: "Gerenciado",
      password: TEST_PASSWORD,
      role: "user",
    });
    createdUserIds.push(createdTarget.user.id);
    expect(createdTarget.user.role).toBe("user");

    await expectTrpcError(
      adminCaller.user.setRole({
        role: "user",
        userId: superadminAccount.id,
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.user.setRole({
        role: "user",
        userId: peerAdminAccount.id,
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.user.setRole({
        role: "admin",
        userId: createdTarget.user.id,
      }),
      "FORBIDDEN"
    );

    const promoted = await superadminCaller.user.setRole({
      role: "admin",
      userId: createdTarget.user.id,
    });
    expect(promoted?.role).toBe("admin");

    const staleAdminSession = await signInAndExtractCookie(
      `managed-user@${emailDomain}`
    );
    const beforeDemoteCaller = await callerForCookie(staleAdminSession.cookie);
    const allowedBeforeDemote = await beforeDemoteCaller.user.list({});
    expect(allowedBeforeDemote.items.length).toBeGreaterThan(0);

    const demoted = await superadminCaller.user.setRole({
      role: "user",
      userId: createdTarget.user.id,
    });
    expect(demoted?.role).toBe("user");

    await expectTrpcError(
      callerForCookie(staleAdminSession.cookie).then((caller) =>
        caller.user.list({})
      ),
      "FORBIDDEN"
    );
  });

  it("protege contra autoação, aplica banimento/desbanimento e bloqueia sessão banida ou revogada", async () => {
    const adminCaller = await callerForCookie(adminAccount.cookie);

    await expectTrpcError(
      adminCaller.user.toggleBan({
        banned: true,
        banReason: "Autobanimento",
        userId: adminAccount.id,
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.user.toggleBan({
        banned: true,
        banReason: "Mesmo nível",
        userId: peerAdminAccount.id,
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.user.toggleBan({
        banned: true,
        banReason: "Nível superior",
        userId: superadminAccount.id,
      }),
      "FORBIDDEN"
    );

    const targetAccount = await createAccount("ban-target", "user");
    const targetBeforeBanCaller = await callerForCookie(targetAccount.cookie);
    const meBeforeBan = await targetBeforeBanCaller.me();
    expect(meBeforeBan.user.id).toBe(targetAccount.id);

    const banned = await adminCaller.user.toggleBan({
      banned: true,
      banReason: "Violação de política",
      userId: targetAccount.id,
    });
    expect(banned?.banned).toBe(true);

    await expectTrpcError(
      callerForCookie(targetAccount.cookie).then((caller) => caller.me()),
      "UNAUTHORIZED"
    );

    const [targetUserRow] = await db
      .select()
      .from(user)
      .where(eq(user.id, targetAccount.id))
      .limit(1);
    if (!targetUserRow) {
      throw new Error("Usuário alvo não encontrado.");
    }
    const syntheticBannedSession = {
      session: {
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 60_000),
        id: "synthetic-session-id",
        impersonatedBy: null,
        ipAddress: null,
        token: "synthetic-token",
        updatedAt: new Date(),
        userAgent: null,
        userId: targetAccount.id,
      },
      user: {
        ...targetUserRow,
        banned: false,
      },
    };
    const staleClaimCaller = appRouter.createCaller({
      actor: toActorContext(syntheticBannedSession),
      auth,
      db,
      requestHeaders: new Headers(),
      session: syntheticBannedSession,
    });
    await expectTrpcError(staleClaimCaller.me(), "FORBIDDEN");

    const unbanned = await adminCaller.user.toggleBan({
      banned: false,
      userId: targetAccount.id,
    });
    expect(unbanned?.banned).toBe(false);

    const afterUnbanSession = await signInAndExtractCookie(targetAccount.email);
    const afterUnbanCaller = await callerForCookie(afterUnbanSession.cookie);
    const meAfterUnban = await afterUnbanCaller.me();
    expect(meAfterUnban.user.banned).toBe(false);

    await db.delete(session).where(eq(session.token, afterUnbanSession.token));
    await expectTrpcError(
      callerForCookie(afterUnbanSession.cookie).then((caller) => caller.me()),
      "UNAUTHORIZED"
    );
    const revokedHttp = await callTrpcHttp("me", afterUnbanSession.cookie);
    expect(revokedHttp.status).toBe(401);

    expect(() =>
      assertSessionPolicy(
        {
          banned: false,
          emailVerified: true,
          id: adminAccount.id,
          role: "admin",
        },
        "revoke",
        {
          id: "s-peer",
          ownerId: peerAdminAccount.id,
          ownerRole: "admin",
        }
      )
    ).toThrow();
  });

  it("bloqueia IDOR e aplica ABAC completo em tarefas", async () => {
    const userOneCaller = await callerForCookie(userOneAccount.cookie);
    const userTwoCaller = await callerForCookie(userTwoAccount.cookie);
    const adminCaller = await callerForCookie(adminAccount.cookie);
    const superadminCaller = await callerForCookie(superadminAccount.cookie);

    const userOneTask = await userOneCaller.task.create({
      isLocked: true,
      assigneeId: userTwoAccount.id,
      title: `Privada ${runId}`,
      visibility: "private",
    });
    expect(userOneTask.ownerId).toBe(userOneAccount.id);
    expect(userOneTask.isLocked).toBe(false);
    expect(userOneTask.assigneeId).toBeNull();

    await expectTrpcError(
      userTwoCaller.task.getById({ id: userOneTask.id }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      userTwoCaller.task.update({ id: userOneTask.id, title: "Sequestrada" }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      userTwoCaller.task.delete({ id: userOneTask.id }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      userOneCaller.task.toggleLock({ id: userOneTask.id, isLocked: true }),
      "FORBIDDEN"
    );

    const userTwoList = await userTwoCaller.task.list({ scope: "all" });
    expect(userTwoList.items.some((item) => item.id === userOneTask.id)).toBe(
      false
    );

    const lockedTask = await adminCaller.task.toggleLock({
      id: userOneTask.id,
      isLocked: true,
    });
    expect(lockedTask?.isLocked).toBe(true);

    await expectTrpcError(
      userOneCaller.task.update({ id: userOneTask.id, title: "Travada" }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.task.update({
        id: userOneTask.id,
        title: "Admin em travada",
      }),
      "FORBIDDEN"
    );

    const adminOwnLockedTask = await adminCaller.task.create({
      isLocked: true,
      title: `Admin travada ${runId}`,
    });
    const adminUpdatedOwn = await adminCaller.task.update({
      id: adminOwnLockedTask.id,
      title: `Admin atualizada ${runId}`,
    });
    expect(adminUpdatedOwn?.title).toBe(`Admin atualizada ${runId}`);

    const superadminTask = await superadminCaller.task.create({
      title: `Superadmin ${runId}`,
      visibility: "private",
    });
    await expectTrpcError(
      adminCaller.task.update({
        id: superadminTask.id,
        title: "Admin em superadmin",
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.task.toggleLock({
        id: superadminTask.id,
        isLocked: true,
      }),
      "FORBIDDEN"
    );
    await expectTrpcError(
      adminCaller.task.delete({ id: superadminTask.id }),
      "FORBIDDEN"
    );

    const superUpdatedUserTask = await superadminCaller.task.update({
      id: userOneTask.id,
      title: `Superadmin override ${runId}`,
    });
    expect(superUpdatedUserTask?.title).toBe(`Superadmin override ${runId}`);

    const assignedTask = await adminCaller.task.create({
      assigneeId: userOneAccount.id,
      title: `Atribuida ${runId}`,
      visibility: "private",
    });
    const updatedByAssignee = await userOneCaller.task.update({
      assigneeId: userTwoAccount.id,
      isLocked: true,
      status: "in_progress",
      title: `Atribuida editada ${runId}`,
      id: assignedTask.id,
    });
    expect(updatedByAssignee?.status).toBe("in_progress");
    expect(updatedByAssignee?.assigneeId).toBe(userOneAccount.id);
    expect(updatedByAssignee?.isLocked).toBe(false);
    await expectTrpcError(
      userOneCaller.task.delete({ id: assignedTask.id }),
      "FORBIDDEN"
    );

    const teamTask = await userOneCaller.task.create({
      title: `Equipe ${runId}`,
      visibility: "team",
    });
    const userTwoReadTeam = await userTwoCaller.task.getById({
      id: teamTask.id,
    });
    expect(userTwoReadTeam.id).toBe(teamTask.id);
  });
});
