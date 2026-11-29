import { createAuth } from "@stack2027/auth";
import { createDb } from "@stack2027/db";

import { ENV } from "./env.server";

export const db = createDb(ENV);
export const auth = createAuth(ENV, db);
