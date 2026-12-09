import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import type { Database } from "@stack2027/db/client";
import * as schema from "@stack2027/db/schema/auth";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { tanstackStartCookies } from "better-auth/tanstack-start";

import { ac, roles } from "./permissions";

export interface AuthEnvironment {
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  extraTrustedOrigins?: readonly string[];
  NODE_ENV: string;
}

/**
 * Cria a instância oficial de autenticação para um banco Drizzle fornecido.
 * O cadastro público força o papel `user`; papéis elevados só podem ser
 * concedidos por fluxos administrativos protegidos por RBAC/ABAC.
 */
export function createAuth(env: AuthEnvironment, database: Database) {
  return betterAuth({
    appName: "AdminSys",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.BETTER_AUTH_URL, ...(env.extraTrustedOrigins ?? [])],
    database: drizzleAdapter(database, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      freshAge: 60 * 15,
    },
    advanced: {
      useSecureCookies: env.NODE_ENV === "production",
      defaultCookieAttributes: {
        sameSite: "lax",
        httpOnly: true,
        path: "/",
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 3 },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              role: "user",
            },
          }),
        },
      },
    },
    plugins: [
      admin({
        ac,
        roles,
        defaultRole: "user",
        adminRoles: ["superadmin", "admin"],
      }),
      tanstackStartCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = Auth["$Infer"]["Session"];
export type AuthUser = Session["user"];
