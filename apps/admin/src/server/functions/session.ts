import { roleSchema } from "@stack2027/contracts/rbac";
import { createServerFn } from "@tanstack/react-start";

import { authMiddleware } from "../middleware/auth";
import { db } from "../services";

export const getSession = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.session) {
      return null;
    }

    const { rows } = await db.$client.query(
      "SELECT id, role, banned, email_verified FROM users WHERE id = $1 LIMIT 1",
      [context.session.user.id]
    );
    const [currentUser] = rows as Array<{
      banned: boolean;
      email_verified: boolean;
      id: string;
      role: string;
    }>;

    if (!currentUser || currentUser.banned) {
      return null;
    }

    const role = roleSchema.safeParse(currentUser.role);
    if (!role.success) {
      return null;
    }

    return {
      user: {
        id: context.session.user.id,
        name: context.session.user.name,
        email: context.session.user.email,
        image: context.session.user.image,
        role: role.data,
        banned: currentUser.banned,
        emailVerified: currentUser.email_verified,
      },
    };
  });
