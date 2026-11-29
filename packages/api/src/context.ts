import type { Session } from "@stack2027/auth";
import type { Database } from "@stack2027/db";

export type Context = {
  session: Session | null;
  db: Database;
};
