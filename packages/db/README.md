# `@stack2027/db` (`packages/db`)

Pacote de PostgreSQL e Drizzle ORM. O schema de autenticação segue o contrato do Better Auth; tarefas usam os valores definidos em `@stack2027/contracts/task`.

## Imports

Importe pelos subpaths explícitos, sem barrel files:

- `@stack2027/db/client` — `createDb` e tipo `Database`
- `@stack2027/db/config` — `DatabaseConfig`
- `@stack2027/db/relations` — relações Drizzle agregadas
- `@stack2027/db/schema/auth` — tabelas e relações de autenticação
- `@stack2027/db/schema/task` — tabela e relações de tarefas

## Ambiente local

O contrato de `NODE_ENV` e `DATABASE_URL` vem de [apps/admin/.env.schema](../../apps/admin/.env.schema) por meio deste pacote em `.env.schema`. O arquivo `.env.example` contém apenas placeholders; use os valores locais no `.env.local` do `apps/admin`, que é ignorado pelo Git.

Com o Docker em execução, os comandos podem ser executados da raiz:

```bash
pnpm --filter @stack2027/db db:start
pnpm --filter @stack2027/db db:generate
pnpm --filter @stack2027/db db:migrate
pnpm --filter @stack2027/db check-types
```

`db:push` está disponível para desenvolvimento local; ambientes compartilhados devem aplicar migrations revisadas.

Os arquivos em `src/migrations/` são gerados pelo Drizzle Kit e não devem ser formatados manualmente.

O pacote não depende de Better Auth nem calcula hashes de senha. O seed do primeiro `superadmin` será integrado ao fluxo oficial de Better Auth quando o pacote de autenticação e seu host estiverem disponíveis.
