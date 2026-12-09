# `@stack2027/db` (`packages/db`)

Pacote de PostgreSQL e Drizzle ORM. Nomes físicos de tabelas seguem inglês, `snake_case` e plural (`users`, `sessions`, `accounts`, `verifications`, `tasks`). As chaves de modelo do Better Auth permanecem singulares para o adapter (`user`, `session`, `account`, `verification`). Tarefas usam os valores definidos em `@stack2027/contracts/tasks`.

## Imports

Importe pelos subpaths explícitos, sem barrel files:

- `@stack2027/db/client` — `createDb` e tipo `Database`
- `@stack2027/db/config` — `DatabaseConfig`
- `@stack2027/db/relations` — relações Drizzle agregadas
- `@stack2027/db/schema/auth` — tabelas e relações de autenticação
- `@stack2027/db/schema/tasks` — tabela e relações de tarefas

## Ambiente local

O contrato de `NODE_ENV` e `DATABASE_URL` vem de [apps/admin/.env.schema](../../apps/admin/.env.schema) por meio deste pacote em `.env.schema`. O arquivo `.env.example` contém apenas placeholders; use os valores locais no `.env.local` do `apps/admin`, que é ignorado pelo Git.

Com o Docker em execução, os comandos podem ser executados da raiz:

> **Atenção:** a migration `20261209041802_eager_landau` remove as tabelas legadas singulares (`user`, `session`, `account`, `verification`, `task`) sem copiar seus registros. Use-a somente em um banco local vazio; não a aplique a um banco legado preenchido sem uma estratégia de migração e backup revisada.

```bash
pnpm --filter @stack2027/db db:start
pnpm --filter @stack2027/db db:generate
pnpm --filter @stack2027/db db:migrate
pnpm --filter @stack2027/db check-types
pnpm db:studio
```

`db:push` está disponível para desenvolvimento local; ambientes compartilhados devem aplicar migrations revisadas.

Os arquivos em `src/migrations/` são gerados pelo Drizzle Kit e não devem ser formatados manualmente.

Arquivos dedicados ao schema de uma tabela usam o mesmo nome plural (`tasks.ts`); arquivos que agrupam vários modelos podem ser nomeados pelo domínio, como `auth.ts`.

O pacote não depende de Better Auth nem calcula hashes de senha. O bootstrap do primeiro `superadmin` fica no AdminSys e usa o comando oficial `auth:seed-superadmin`, que chama o Better Auth Admin CLI e solicita a senha interativamente.
