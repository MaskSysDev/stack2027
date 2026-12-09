import { defineConfig } from "drizzle-kit";
import "varlock/auto-load";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL deve estar definida para executar drizzle-kit."
  );
}

export default defineConfig({
  schema: ["./src/schema/auth.ts", "./src/schema/tasks.ts"],
  out: "./src/migrations",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: {
    url: databaseUrl,
  },
});
