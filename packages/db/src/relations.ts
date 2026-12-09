import { defineRelations } from "drizzle-orm";

import {
  account,
  authRelations,
  session,
  user,
  verification,
} from "./schema/auth";
import { task, taskRelations } from "./schema/tasks";

const schema = { user, session, account, verification, task };

export const relations = {
  ...defineRelations(schema),
  ...authRelations,
  ...taskRelations,
};
