# `@stack2027/api`

Camada tRPC tipada do AdminSys. Centraliza contexto, procedures protegidas, RBAC e routers de domínio.

## Subpaths

| Import                        | Conteúdo                                                                |
| ----------------------------- | ----------------------------------------------------------------------- |
| `@stack2027/api/context`      | Tipo `Context` usado pelos procedures                                   |
| `@stack2027/api/trpc`         | `router`, `publicProcedure`, `protectedProcedure` e `requirePermission` |
| `@stack2027/api/routers/app`  | Router raiz, dashboard e composição dos routers                         |
| `@stack2027/api/routers/task` | Operações protegidas de tasks                                           |
| `@stack2027/api/routers/user` | Operações protegidas de users                                           |

Importe pelos subpaths granulares; não use barrel files.

## Invariantes

- `protectedProcedure` exige sessão, busca o usuário atual no banco e rejeita conta inexistente ou banida.
- `requirePermission` verifica a matriz declarativa em `@stack2027/contracts/rbac`.
- Routers administrativos recarregam o alvo antes de avaliar hierarquia ou ABAC.
- A API retorna `401 UNAUTHORIZED` sem sessão e `403 FORBIDDEN` sem papel ou atributo suficiente.

Comandos:

```bash
pnpm --filter @stack2027/api check-types
pnpm --filter @stack2027/api test
```

`test` executa integração com PostgreSQL real (`DATABASE_URL`; por padrão usa o banco local do `plans/000`). Os testes criam/limpam seus próprios dados.
