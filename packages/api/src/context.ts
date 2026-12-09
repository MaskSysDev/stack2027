import type { Auth, Session } from "@stack2027/auth/server";
import type { ActorContext } from "@stack2027/contracts/abac";
import type { Database } from "@stack2027/db/client";

export interface Context {
  actor: ActorContext | null;
  auth: Auth;
  db: Database;
  requestHeaders: Headers;
  session: Session | null;
}
