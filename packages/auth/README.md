# `@stack2027/auth`

Pacote de autenticação e políticas do AdminSys. Configura o Better Auth com adapter Drizzle e exporta os adaptadores usados pela API para converter decisões puras de RBAC/ABAC em erros de autorização.

## Subpaths

| Import                        | Conteúdo                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@stack2027/auth/server`      | `createAuth`, `Auth`, `Session` e configuração do servidor                                                    |
| `@stack2027/auth/client`      | Helpers do cliente Better Auth                                                                                |
| `@stack2027/auth/policy`      | Conversão de sessão para ator e assertivas `assertTaskPolicy`, `assertUserAdminPolicy`, `assertSessionPolicy` |
| `@stack2027/auth/permissions` | Acesso do Better Auth a recursos e papéis administrativos                                                     |

Importe pelos subpaths granulares; não use barrel files.

## Invariantes

- `ROLES`, `ROLE_PERMISSIONS` e `STATEMENTS` continuam definidos em `@stack2027/contracts/rbac`.
- A política servidor revalida a decisão apenas depois de confirmar o estado atual da conta e do recurso.
- Contas banidas são negadas por `protectedProcedure` antes da execução do resolver.
- Mudanças de papel ou estado administrativo usam o banco como estado atual; dados enviados pela UI não substituem esse estado.

Comandos:

```bash
pnpm --filter @stack2027/auth check-types
pnpm --filter admin run auth:generate
```
