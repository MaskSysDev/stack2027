import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { ac, roles } from "./permissions";

/**
 * Cria o cliente React do Better Auth com controle de usuários administrativos.
 * O `baseURL` deve apontar para o mesmo origin servido pelo app AdminSys.
 */
export function createAuthClientInstance(baseURL?: string) {
  return createAuthClient({
    baseURL,
    plugins: [adminClient({ ac, roles })],
  });
}
