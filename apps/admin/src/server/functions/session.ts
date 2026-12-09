import { toActorContext } from "@stack2027/auth/policy";
import { createServerFn } from "@tanstack/react-start";

import { authMiddleware } from "../middleware/auth";

export const getSession = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => {
    if (!context.session) {
      return null;
    }

    const actor = toActorContext(context.session);
    return {
      session: {
        id: context.session.session.id,
      },
      user: {
        id: context.session.user.id,
        name: context.session.user.name,
        email: context.session.user.email,
        image: context.session.user.image,
        role: actor.role,
        banned: actor.banned,
        emailVerified: actor.emailVerified,
      },
    };
  });
