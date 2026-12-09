import type { Context as ApiContext } from "@stack2027/api/context";
import { toActorContext } from "@stack2027/auth/policy";

import { auth, db } from "./services";

export async function createContext({
  req,
}: {
  req: Request;
}): Promise<ApiContext> {
  const session = await auth.api.getSession({ headers: req.headers });
  return {
    actor: session ? toActorContext(session) : null,
    auth,
    db,
    requestHeaders: req.headers,
    session,
  };
}
