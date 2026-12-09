import { spawn } from "node:child_process";
import { createServer } from "vite";

const email = process.env.SEED_SUPERADMIN_EMAIL?.trim();

if (!email) {
  throw new Error("Defina SEED_SUPERADMIN_EMAIL no ambiente local.");
}

const server = await createServer({
  configFile: "vite.config.ts",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
let db;
let alreadySeeded = false;

try {
  const { db: database } = await server.ssrLoadModule(
    "/src/server/services.ts"
  );
  db = database;
  const { rows } = await db.$client.query(
    "SELECT role FROM users WHERE lower(email) = $1 LIMIT 1",
    [email.toLowerCase()]
  );
  const [existing] = rows;

  if (existing) {
    if (existing.role !== "superadmin") {
      throw new Error(
        "O e-mail de seed já pertence a uma conta sem papel superadmin."
      );
    }

    alreadySeeded = true;
  }
} finally {
  if (db) {
    await db.$client.end();
  }
  await server.close();
}

if (alreadySeeded) {
  console.log("O superadmin de seed já existe; nenhuma conta foi alterada.");
} else {
  const child = spawn(
    "pnpm",
    [
      "dlx",
      "auth@1.7.22",
      "create-admin",
      "--config",
      "src/server/services.ts",
      "--email",
      email,
      "--role",
      "superadmin",
    ],
    { stdio: "inherit" }
  );

  const exitCode = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`CLI do Better Auth encerrou com o sinal ${signal}.`));
        return;
      }

      resolve(code ?? 1);
    });
  });

  if (exitCode !== 0) {
    process.exitCode = exitCode;
  }
}
