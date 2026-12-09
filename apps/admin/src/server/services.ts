import { createAuth } from "@stack2027/auth/server";
import { createDb } from "@stack2027/db/client";

import { ENV } from "@/env";

export const db = createDb({ DATABASE_URL: ENV.DATABASE_URL });
export const auth = createAuth(
  {
    BETTER_AUTH_SECRET: ENV.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: ENV.BETTER_AUTH_URL,
    NODE_ENV: ENV.NODE_ENV,
  },
  db
);
