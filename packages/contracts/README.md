# `@stack2027/contracts` (`packages/contracts`)

Pacote **puro** de contratos do boilerplate: depende apenas de `zod` e roda no servidor e no browser. Nada aqui acessa banco, sessão, `process.env` ou React.

> TypeScript é a fonte da verdade: papéis, ações, schemas e políticas vivem no código. READMEs e planos devem referenciar os símbolos em vez de copiar as listas.

---

## Subpaths

| Import                            | Conteúdo                                                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `@stack2027/contracts/errors`     | `ERROR_CODES`, `ERROR_MESSAGES`, `ERROR_HTTP_STATUS`, `DomainError`                                                                     |
| `@stack2027/contracts/rbac`       | `ROLES`, `ROLE_LEVEL`, `STATEMENTS`, `ROLE_PERMISSIONS`, `hasPermission`, `hasRoleAtLeast`                                              |
| `@stack2027/contracts/abac`       | `ActorContext`, atributos de task/usuário/sessão, `canAccessTask`, `canManageUser`, `canManageSession` e `PolicyDecision`               |
| `@stack2027/contracts/auth`       | `signInInputSchema`, `signUpPayloadSchema`, `signUpInputSchema` e limites de senha                                                      |
| `@stack2027/contracts/tasks`      | Constantes e schemas de task (`createTaskSchema`, `updateTaskSchema`, `tasksFilterSchema`, `taskDtoSchema`)                             |
| `@stack2027/contracts/users`      | Schemas de gestão de usuários (`usersFilterSchema`, `createUserSchema`, `updateUserRoleSchema`, `toggleUserBanSchema`, `userDtoSchema`) |
| `@stack2027/contracts/pagination` | `paginationQuerySchema`, `SORT_DIRECTIONS` e `PaginatedResult<T>`                                                                       |

Sem barrel files: importe pelo subpath exato.

Contratos de um registro permanecem singulares (`createUserSchema`, `userDtoSchema`); filtros, escopos e ordenação de coleções usam plural (`usersFilterSchema`, `USERS_SORT_FIELDS`, `tasksFilterSchema`).

---

## RBAC e ABAC

- A matriz de permissões é declarativa em `src/rbac.ts` (`STATEMENTS` + `ROLE_PERMISSIONS`). `packages/auth` reutiliza o mesmo statement no `createAccessControl` do Better Auth; **não duplique** a matriz.
- As políticas de `src/abac.ts` são funções puras que recebem o ator e o recurso e devolvem `PolicyDecision`. Elas começam pela checagem RBAC (defesa em profundidade) e depois aplicam as regras de atributo (`ownerId`, `assigneeId`, `visibility`, `isLocked`, `ownerRole`, hierarquia de papéis).
- A API nunca deve confiar apenas no `PolicyDecision` da UI: cada procedure revalida o ator e o registro atual no servidor.

---

## Scripts

A partir da raiz:

```bash
pnpm --filter @stack2027/contracts check-types
pnpm --filter @stack2027/contracts test
```

Os testes usam o Vitest embutido no Vite+ (`vp test`) e cobrem a matriz RBAC e as bordas ABAC (conta banida, tarefa travada, tarefas de `superadmin`, autoproteção e hierarquia).
