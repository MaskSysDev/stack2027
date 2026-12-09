# Plano 001 — Autenticação Better Auth, RBAC + ABAC (`superadmin`, `admin`, `user`) e CRUD de Tasks no `admin`

> **Status:** `Concluído`
> **App afetado:** `apps/admin` (AdminSys — porta `3002`)  
> **Pacotes criados/atualizados:** `@stack2027/contracts`, `@stack2027/db`, `@stack2027/auth`, `@stack2027/api`, `@stack2027/ui` (primitivas/blocos reutilizáveis se faltarem)  
> **Pré-requisitos:** [plano 000 — Bootstrap de Ambiente e Baseline](./000-bootstrap-environment.md) concluído (Docker, `.env` e `pnpm check` verdes)  
> **Referências no repositório:** `packages-examples/{db,auth,api}`, `apps-examples/web`, [AGENTS.md](../AGENTS.md)

---

## 1. Objetivo

Transformar o `apps/admin` (atualmente apenas layout com dados estáticos em `src/data/`) na **fundação funcional e segura do boilerplate `stack2027`**, entregando:

1. **Estrutura de pacotes e contratos bem definida** (`contracts`, `db`, `auth`, `api`), reutilizável para projetos futuros (e-commerce, plataforma de vídeos, lanchonetes, barbearias e SaaS).
2. **Autenticação real com Better Auth** (versão definida no `catalog:` de `pnpm-workspace.yaml`) usando PostgreSQL + Drizzle ORM e integração SSR com TanStack Start (`tanstackStartCookies`).
3. **Autorização em duas camadas (RBAC + ABAC)** com os papéis `superadmin`, `admin` e `user`:
   - **RBAC** gerenciado de forma tipada com `createAccessControl` + plugin `admin` do Better Auth;
   - **ABAC** avaliando atributos de sujeito, recurso (ex.: `ownerId`, `assigneeId`, `visibility`, `isLocked`, `targetRole`) e ambiente no servidor.
4. **CRUD completo de `tasks` relacionadas ao usuário** (`ownerId` obrigatório e `assigneeId` opcional) no `apps/admin` (`/tasks`), além da **gestão real de usuários** em `/users` respeitando hierarquia RBAC + ABAC.

---

## 2. Escopo e Não-Escopo

### Dentro do escopo

- Atualizar `pnpm-workspace.yaml` (`catalog:` e pacotes ativos, se necessário; verificar `apps/*` e `packages/*` já presentes).
- Criar `@stack2027/contracts` com schemas Zod, tipos de domínio, matriz RBAC e tipos/avaliador puro de ABAC.
- Migrar e evoluir `@stack2027/db` a partir de `packages-examples/db`, adicionando campos do plugin `admin` do Better Auth nas tabelas físicas `users`/`sessions` e a tabela `tasks` relacionada ao usuário.
- Migrar e evoluir `@stack2027/auth` a partir de `packages-examples/auth`, configurando Better Auth (`emailAndPassword`, `admin` plugin, `tanstackStartCookies`, hardening de segurança) e o motor de decisão `evaluatePolicy` / `assertPolicy` (RBAC + ABAC).
- Migrar e evoluir `@stack2027/api` a partir de `packages-examples/api`, com procedures tRPC (`publicProcedure`, `protectedProcedure`, `requirePermission`), `taskRouter` e `userRouter` com paginação/ordenação/filtros server-side.
- Criar camada reutilizável de tabela em `@stack2027/ui/components/data-table/*` sobre `@tanstack/react-table` e `@stack2027/ui/components/ui/table`.
- Integrar Varlock (`.env.schema` + `@varlock/vite-integration`), endpoints `/api/auth/$` e `/api/trpc/$`, `@tanstack/react-query` + `@trpc/tanstack-react-query` + `@tanstack/react-router-ssr-query`, guards de rota (`_admin/route.tsx`), telas `/login` e `/register`, `/tasks` (CRUD) e `/users` no `apps/admin`.
- Criar bootstrap idempotente para o primeiro `superadmin`; tarefas de exemplo serão criadas pela interface `/tasks`, sem inserção automática de conteúdo de demonstração.

### Fora do escopo (não implementar neste plano)

- Integração de autenticação/API no `apps/web` (SiteSys) — ficará para plano posterior usando os mesmos pacotes.
- Host separado `apps/server` ou documentação `apps/docs` (Fumadocs).
- Multi-tenancy completo (`organization` / `storeId` no banco) — apenas preparar os contratos ABAC com ponto de extensão limpo (`scope?: { tenantId?: string }`).
- OAuth social, 2FA, recuperação de senha com envio real de e-mail (SMTP) — deixar hooks documentados sem dependência externa.
- Módulos de negócio específicos (produtos, pedidos, vídeos, agendamentos).

---

## 3. Responsabilidades dos Pacotes e Contratos

### 3.1. Regra Estrutural Obrigatória (`noBarrelFile` e ESM)

- **Proibido barrel files (`index.ts` re-exportando subarquivos)** por causa do `ultracite check` (`noBarrelFile`).
- Todos os pacotes novos devem declarar `exports` granulares no `package.json` (subpaths explícitos) e estender `@stack2027/config/tsconfig.node.json` (ou `tsconfig.base.json` no `contracts`).
- Nunca importar bibliotecas bloqueadas em `biome.json` (`next/*`, `react-router-dom`, `swr`, `react-hook-form`, `formik`, `@apollo/client`).

### 3.2. `@stack2027/contracts` (`packages/contracts`)

Pacote **100% puro** (depende apenas de `zod`; roda tanto no servidor quanto no browser).

```text
packages/contracts/
├── package.json              # exports: ./auth, ./rbac, ./abac, ./tasks, ./users, ./errors
├── tsconfig.json             # extends @stack2027/config/tsconfig.base.json
└── src/
    ├── errors.ts             # Códigos padronizados de erro de domínio (UNAUTHORIZED, FORBIDDEN, NOT_FOUND, CONFLICT, VALIDATION_ERROR)
    ├── rbac.ts               # Roles ("superadmin" | "admin" | "user"), recursos e ações (statements)
    ├── abac.ts               # Tipos Actor, PolicyAction, PolicyDecision e avaliadores puros de política
    ├── auth.ts               # Schemas Zod de signInInputSchema, signUpInputSchema (pt-BR messages)
    ├── tasks.ts              # Schemas Zod de tasks (create, update, collection filter, id, status, priority, visibility)
    └── users.ts              # Schemas Zod de gestão de usuários (list, create, updateRole, toggleBan)
```

#### Contratos principais

1. **Papéis e Hierarquia (`src/rbac.ts`)**:
   - `ROLES = ["superadmin", "admin", "user"] as const`
   - `ROLE_LEVEL = { user: 1, admin: 2, superadmin: 3 } as const` (usado para regras ABAC de não escalonamento de privilégio).
   - Mapa declarativo de recursos e ações (base compartilhada com Better Auth `createAccessControl`):
     - `user`: `create`, `list`, `set-role`, `ban`, `impersonate`, `delete`, `set-password` (alinhado ao `defaultStatements` do plugin `admin` do Better Auth).
     - `session`: `list`, `revoke`, `delete` (alinhado ao `defaultStatements`).
     - `task`: `create`, `read`, `update`, `delete`, `assign`, `lock`.
     - `dashboard`: `read`, `read-global`.
   - Matriz RBAC inicial:
     - `superadmin`: todas as ações em `user`, `session`, `task`, `dashboard`.
     - `admin`: `user` (`create`, `list`, `set-role`, `ban`, `set-password`), `session` (`list`, `revoke`), `task` (`create`, `read`, `update`, `delete`, `assign`, `lock`), `dashboard` (`read`, `read-global`).
     - `user`: `task` (`create`, `read`, `update`, `delete`), `dashboard` (`read`). **Sem** permissões em `user` ou `session` administrativo.

2. **Contratos ABAC (`src/abac.ts`)**:
   - `ActorContext`: `{ id: string; role: Role; banned: boolean; emailVerified: boolean }`
   - `TaskResourceAttributes`: `{ id: string; ownerId: string; assigneeId: string | null; status: TaskStatus; visibility: TaskVisibility; isLocked: boolean; ownerRole?: Role }`
   - `UserTargetAttributes`: `{ id: string; role: Role; banned: boolean }`
   - Assinatura pura:
     - `canAccessTask(actor: ActorContext, action: TaskAction, task?: TaskResourceAttributes): PolicyDecision`
     - `canManageUser(actor: ActorContext, action: UserAdminAction, target?: UserTargetAttributes, nextRole?: Role): PolicyDecision`
   - Regras ABAC explícitas:
     - **Conta ativa**: se `actor.banned === true`, nega qualquer ação (`FORBIDDEN`).
     - **Tasks — leitura (`read`)**:
       - `superadmin` e `admin`: podem ler qualquer task.
       - `user`: somente se `task.ownerId === actor.id || task.assigneeId === actor.id` ou `task.visibility === "team"` (se houver escopo futuro, restringir ao mesmo tenant). Para o MVP inicial do `admin`, `visibility === "team"` permite leitura por usuários autenticados caso explicitamente marcada como `team`, enquanto `"private"` restringe ao dono/atribuído.
     - **Tasks — atualização (`update`)**:
       - `superadmin`: permitido mesmo se `task.isLocked === true`.
       - `admin`: permitido se a task **não** pertence a um `superadmin` (`task.ownerRole !== "superadmin"`) e (`!task.isLocked` ou o próprio `admin` é o `ownerId`).
       - `user`: permitido **somente** se (`task.ownerId === actor.id || task.assigneeId === actor.id`) **e** `task.isLocked === false`; ademais, `user` comum não pode alterar `isLocked` nem `ownerId` nem reatribuir `assigneeId` para terceiros (campos protegidos validados no handler).
     - **Tasks — exclusão (`delete`) e trava (`lock`)**:
       - `delete`: `superadmin` (qualquer), `admin` (qualquer exceto `ownerRole === "superadmin"` e não travada, salvo se for o dono), `user` (somente se `task.ownerId === actor.id` e `!task.isLocked`).
       - `lock`: somente `superadmin` ou `admin` (RBAC já restringe; ABAC impede `admin` de travar/destravar task de `superadmin`).
     - **Gestão de usuários (`user`)**:
       - Auto-proteção: ninguém pode banir ou excluir a própria conta (`target.id === actor.id` negado para `ban`/`delete`).
       - Hierarquia estrita: um ator só pode gerenciar (`set-role`, `ban`, `delete`, `set-password`, `revoke`) um alvo se `ROLE_LEVEL[actor.role] > ROLE_LEVEL[target.role]` (ou seja, `admin` **não** pode alterar/banir outro `admin` nem um `superadmin`; apenas `superadmin` gerencia `admin`).
       - Promoção: apenas `superadmin` pode atribuir `nextRole === "admin"` ou `nextRole === "superadmin"`.

3. **Contrato de Task (`src/tasks.ts`)**:
   - `TASK_STATUSES = ["todo", "in_progress", "done", "archived"] as const`
   - `TASK_PRIORITIES = ["low", "medium", "high"] as const`
   - `TASK_VISIBILITIES = ["private", "team"] as const`
   - Schemas: `createTaskSchema`, `updateTaskSchema`, `tasksFilterSchema` (status, priority, scope: `"mine" | "assigned" | "all"`, search, page, pageSize), `taskIdSchema` (`z.uuid()`).

---

### 3.3. `@stack2027/db` (`packages/db`)

Baseado em `packages-examples/db`, atualizado para a versão de `drizzle-orm` do `catalog:` (`pnpm-workspace.yaml`) e regras do Ultracite.

```text
packages/db/
├── package.json              # exports: ./client, ./schema/auth, ./schema/tasks, ./relations, ./config; scripts db:start/db:stop/db:down/db:generate/db:migrate/db:push
├── tsconfig.json             # extends @stack2027/config/tsconfig.node.json
├── .env.schema               # @import do apps/admin (NODE_ENV, DATABASE_*) + @generateTsTypes para ./src/env.ts
├── .env.example              # placeholders de DATABASE_URL
├── .gitignore                # ignora .env e /src/env.ts
├── drizzle.config.ts         # importa "varlock/auto-load" para ler DATABASE_URL
├── docker-compose.yml        # PostgreSQL 18 (porta 5432) conforme contrato do plano 000
└── src/
    ├── config.ts             # DatabaseConfig { DATABASE_URL: string }
    ├── client.ts             # createDb(env) com drizzle(pool/url, { relations })
    ├── relations.ts          # agrega authRelations + taskRelations via defineRelationsPart
    └── schema/
        ├── auth.ts           # modelos Better Auth user/session/account/verification em tabelas físicas plurais
        └── tasks.ts          # tabela tasks com ownerId -> users.id (cascade) e assigneeId -> users.id (set null)
```

#### Requisitos críticos do schema

Os nomes físicos das tabelas são plurais (`users`, `sessions`, `accounts`, `verifications`, `tasks`). As chaves de modelo Better Auth continuam singulares no schema do adapter; não defina `modelName` como o nome físico da tabela.

- **Modelo Better Auth `user` / tabela física `users`** (compatível com o plugin `admin`):
  - Campos padrão (`id`, `name`, `email`, `emailVerified`, `image`, `createdAt`, `updatedAt`).
  - Campos do plugin `admin`: `role` (`text`, default `"user"`, not null), `banned` (`boolean`, default `false`, not null), `banReason` (`text`), `banExpires` (`timestamp`).
- **Modelo Better Auth `session` / tabela física `sessions`**:
  - Campos padrão + `impersonatedBy` (`text`, nullable) para suporte ao plugin `admin`.
- **Tabela física `tasks`**:
  - `id`: `uuid("id").defaultRandom().primaryKey()`
  - `title`: `text("title").notNull()`
  - `description`: `text("description")`
  - `status`: `text("status", { enum: TASK_STATUSES }).default("todo").notNull()`
  - `priority`: `text("priority", { enum: TASK_PRIORITIES }).default("medium").notNull()`
  - `visibility`: `text("visibility", { enum: TASK_VISIBILITIES }).default("private").notNull()`
  - `isLocked`: `boolean("is_locked").default(false).notNull()`
  - `dueDate`: `timestamp("due_date", { withTimezone: true })`
  - `ownerId`: `text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" })`
  - `assigneeId`: `text("assignee_id").references(() => user.id, { onDelete: "set null" })`
  - `createdAt`, `updatedAt`: `timestamp(..., { withTimezone: true }).defaultNow().notNull()`
  - Índices: `task_owner_idx(ownerId)`, `task_assignee_idx(assigneeId)`, `task_status_idx(status)`.
- **Regra de schema**: sempre regenerar ou validar `schema/auth.ts` com a CLI do Better Auth (`auth generate`) após configurar o plugin `admin`, para evitar divergência de nomes de colunas/modelos.

---

### 3.4. `@stack2027/auth` (`packages/auth`)

Baseado em `packages-examples/auth`, adicionando RBAC (Better Auth `admin` plugin) e ABAC.

```text
packages/auth/
├── package.json              # exports: ./server, ./client, ./permissions, ./policy
├── tsconfig.json             # extends @stack2027/config/tsconfig.node.json
└── src/
    ├── permissions.ts        # createAccessControl(statement) + roles (superadmin, admin, user)
    ├── policy.ts             # Ponte servidor entre Session/Actor e avaliadores ABAC de @stack2027/contracts
    ├── server.ts             # createAuth(env, database) + tipos Session / AuthUser
    └── client.ts             # createAuthClientFactory(baseURL?) com adminClient({ ac, roles })
```

#### Configurações de segurança obrigatórias no `createAuth(env, database)`

- **Adapter**: `drizzleAdapter(database, { provider: "pg", schema })` usando `@stack2027/db/schema/auth`; preserve as chaves canônicas singulares (`user`, `session`, `account`, `verification`) embora os nomes físicos das tabelas sejam plurais.
- **Origens e CSRF**: `baseURL: env.BETTER_AUTH_URL`, `trustedOrigins: [env.BETTER_AUTH_URL, ...extraTrustedOrigins]`, `advanced.disableCSRFCheck: false` (padrão seguro).
- **Segredo**: `secret: env.BETTER_AUTH_SECRET` (mínimo 32 caracteres validado via Varlock).
- **Cookies e Sessão**:
  - `session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24, freshAge: 60 * 15 }`
  - `advanced.useSecureCookies`: `env.NODE_ENV === "production"`
  - `advanced.defaultCookieAttributes`: `{ sameSite: "lax", httpOnly: true, path: "/" }`
- **Rate Limiting**:
  - `rateLimit: { enabled: true, storage: "database", customRules: { "/api/auth/sign-in/email": { window: 60, max: 5 }, "/api/auth/sign-up/email": { window: 60, max: 3 } } }` (ajustar em ambiente de teste se necessário).
- **Cadastro seguro**:
  - `emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 }`
  - O plugin Admin do Better Auth deve manter `role` fora dos campos aceitos no cadastro público (`input: false`) e usar `defaultRole: "user"`; o endpoint administrativo protegido pode atribuir papéis após a autorização RBAC/ABAC.
- **Plugins**:
  - `admin({ ac, roles: { superadmin, admin: adminRole, user: userRole }, defaultRole: "user", adminRoles: ["superadmin", "admin"] })` importado de `"better-auth/plugins/admin"` (tree-shaking conforme skill do Better Auth).
  - `tanstackStartCookies()` de `"better-auth/tanstack-start"` **como último plugin**.

---

### 3.5. `@stack2027/api` (`packages/api`)

Camada tRPC v11 que consome `@stack2027/auth`, `@stack2027/db` e `@stack2027/contracts`.

```text
packages/api/
├── package.json              # exports: ./context, ./trpc, ./routers/app, ./routers/task, ./routers/user
├── tsconfig.json             # extends @stack2027/config/tsconfig.node.json
└── src/
    ├── context.ts            # Context { db, session, actor, requestHeaders }
    ├── trpc.ts               # publicProcedure, protectedProcedure, requirePermission(...)
    └── routers/
        ├── app.ts            # appRouter (healthCheck, me, task, user, dashboard)
        ├── task.ts           # CRUD de tasks com RBAC + ABAC (filtro no SQL + assertPolicy por registro)
        └── user.ts           # Listagem e gestão de usuários com RBAC + ABAC + delegação para auth.api
```

#### Garantias de segurança nas procedures

- `protectedProcedure`: exige `ctx.session` e `ctx.actor`, além de verificar `!ctx.actor.banned` (usuário banido recebe `FORBIDDEN` mesmo que tenha cookie residual antes da expiração).
- `requirePermission(permissions)`: middleware RBAC que verifica o mapa de permissões do papel do ator antes de executar o resolver.
- **Task Router (`routers/task.ts`)**:
  - `list`: `user` comum só recebe query SQL filtrada por `ownerId === actor.id` ou `assigneeId === actor.id` (ou `visibility === "team"` quando solicitado e permitido); `admin`/`superadmin` podem filtrar `scope: "all"`. Nunca retornar registros de terceiros privados para `user`.
  - `getById`: busca task + papel do dono, avalia `canAccessTask(actor, "read", taskAttrs)`, retorna `NOT_FOUND` ou `FORBIDDEN` sem vazar metadados em excesso.
  - `create`: `ownerId` é **sempre** `ctx.actor.id` (ignorar qualquer `ownerId` enviado pelo cliente). Somente `admin`/`superadmin` podem definir `assigneeId` diferente de `actor.id` e `isLocked`.
  - `update`: busca registro atual, avalia `canAccessTask(actor, "update", taskAttrs)`. Para `user`, restringir campos mutáveis (não pode alterar `isLocked` nem `assigneeId` para outro usuário).
  - `delete`: busca registro atual, avalia `canAccessTask(actor, "delete", taskAttrs)` antes do `delete`.
  - `toggleLock`: protegido por RBAC (`task: ["lock"]`) + ABAC (`admin` não trava task de `superadmin`).
- **User Router (`routers/user.ts`)**:
  - `list`: protegido por RBAC (`user: ["list"]` — bloqueia `user` comum com `403`). Suporta busca, filtro por `role`/`banned` e paginação.
  - `create`: protegido por RBAC (`user: ["create"]`) + ABAC (`admin` só pode criar `user`; apenas `superadmin` pode criar `admin` ou `superadmin`). Usa `auth.api.createUser(...)` no servidor (ou validação equivalente do plugin `admin`) para garantir hash de senha padrão do Better Auth.
  - `setRole`: verifica `canManageUser(actor, "set-role", target, input.role)` e aplica via `auth.api.setRole(...)` ou atualização controlada + revogação/refresh.
  - `toggleBan`: verifica `canManageUser(actor, "ban", target)` (impede autobanimento e impede `admin` de banir `admin`/`superadmin`) e aplica via `auth.api.banUser` / `unbanUser`.

---

## 4. Plano de Execução Passo a Passo

### Fase 1 — Dependências de Catálogo (`catalog:`) e Pacote `@stack2027/contracts`

- **Arquivos alvo:**
  - `pnpm-workspace.yaml`
  - `apps/admin/package.json` e `apps/web/package.json` (remover pins locais que devem virar `catalog:`)
  - `packages/contracts/*`
- **Passos:**
  1. Verificar e sincronizar no `catalog:` em `pnpm-workspace.yaml` as dependências que serão compartilhadas entre pacotes e apps (mantendo alinhamento com as versões já resolvidas no `pnpm-workspace.yaml` e `pnpm-lock.yaml`, sem hardcode desalinhado). Dependências pinadas por design em `packages/ui` (ex.: `@base-ui/react`, `@shadcn/react`, `cmdk`) **não** entram no catálogo:
     - `@better-auth/core` e `@better-auth/drizzle-adapter` (mesma versão de `better-auth` no `catalog:`)
     - `@tanstack/react-query` e `@tanstack/react-query-devtools` (alinhado ao `apps/web`)
     - `@tanstack/react-form` (unificar entrada já usada em `apps/admin` e `apps/web`)
     - `@tanstack/react-table`
     - `@trpc/tanstack-react-query` (mesma linha de `@trpc/client` e `@trpc/server` no `catalog:`)
     - `@varlock/vite-integration`
     - `drizzle-kit` (mesma versão de `drizzle-orm` no `catalog:`)
     - `pg`
  2. Criar `packages/contracts/package.json` (sem barrel files, `exports` por subpath `./errors`, `./rbac`, `./abac`, `./auth`, `./tasks`, `./users`) e `tsconfig.json` estendendo `@stack2027/config/tsconfig.base.json`.
  3. Implementar `errors.ts`, `rbac.ts`, `abac.ts`, `auth.ts`, `tasks.ts` e `users.ts` com JSDoc em pt-BR e código em inglês.
  4. Adicionar testes unitários puros com `vp test` (Vitest embutido no Vite+) cobrindo a matriz RBAC e todas as bordas ABAC (`superadmin`, `admin`, `user`, `isLocked`, `ownerId`, `assigneeId`, `banned`, hierarquia de `setRole`/`ban`).
- **Critério de conclusão:** `pnpm install` resolvido e `pnpm --filter @stack2027/contracts check-types` + testes unitários de políticas passando.

---

### Fase 2 — Pacote `@stack2027/db` (PostgreSQL + Drizzle ORM)

- **Arquivos alvo:**
  - `packages/db/*` (migrando e adaptando `packages-examples/db`)
- **Passos:**
  1. Criar `packages/db/package.json` com subpaths explícitos (`./client`, `./config`, `./relations`, `./schema/auth`, `./schema/tasks`), scripts `db:*` e dependências via `catalog:`.
  2. Criar `packages/db/.env.schema` importando do app que detém o contrato (`@import(../../apps/admin/, pick=[NODE_ENV, DATABASE_*])`) e gerando `./src/env.ts`; adicionar `.env.example` com placeholders e `.gitignore` do pacote cobrindo `.env` e `/src/env.ts`. Sem esse schema, `drizzle-kit` não enxerga `DATABASE_URL`.
  3. Copiar e adaptar `docker-compose.yml` e `drizzle.config.ts` de `packages-examples/db`, ajustando conformidade com Biome/Ultracite (aspas duplas, ponto e vírgula, `verbatimModuleSyntax`). O `drizzle.config.ts` deve manter `import "varlock/auto-load"`.
  4. Criar `src/schema/auth.ts` com os modelos Better Auth `user` (`role`, `banned`, `banReason`, `banExpires`), `session` (`impersonatedBy`), `account`, `verification` mapeados às tabelas físicas plurais, e `authRelations` (`defineRelationsPart`).
  5. Criar `src/schema/tasks.ts` com a tabela física `tasks` (`uuid` PK, `ownerId`, `assigneeId`, `status`, `priority`, `visibility`, `isLocked`, `dueDate`, timestamps) e `taskRelations` (`defineRelationsPart`).
  6. Criar `src/relations.ts` e `src/client.ts` (`createDb`).
  7. Subir o Postgres local (`pnpm --filter @stack2027/db db:start`) e gerar/aplicar migrations (`db:generate` / `db:migrate` ou `db:push` em dev).
- O bootstrap do primeiro `superadmin` fica em `apps/admin/scripts/seed-superadmin.mjs` e usa o CLI oficial do Better Auth com senha interativa; `@stack2027/db` não depende de Better Auth nem calcula hashes de senha.
- **Critério de conclusão:** Banco PostgreSQL rodando, schema migrado sem erros e `pnpm --filter @stack2027/db check-types` verde.

---

### Fase 3 — Pacote `@stack2027/auth` (Better Auth + Motor RBAC/ABAC)

- **Arquivos alvo:**
  - `packages/auth/*` (migrando e evoluindo `packages-examples/auth`)
- **Passos:**
  1. Criar `packages/auth/package.json` com subpaths `./server`, `./client`, `./permissions`, `./policy`.
  2. Implementar `src/permissions.ts`:
     - `createAccessControl` com `defaultStatements` + statements customizados (`task`, `dashboard`) sincronizados com `@stack2027/contracts/rbac`.
     - Exportar `ac`, `superadminRole`, `adminRole`, `userRole` e o mapa `roles`.
  3. Implementar `src/server.ts`:
     - `createAuth(env, database)` com `drizzleAdapter`, `emailAndPassword`, `admin({ ac, roles, defaultRole: "user", ... })` de `better-auth/plugins/admin`, rate limit e `tanstackStartCookies()` no final. O schema do plugin impede que o cadastro público envie `role`; hooks globais não devem sobrescrever papéis concedidos pelo endpoint administrativo.
     - Exportar tipos `Auth`, `Session`, `AuthUser`.
  4. Implementar `src/client.ts`:
     - Fábrica `createAuthClientInstance(baseURL?)` usando `createAuthClient` de `better-auth/react` + `adminClient` de `better-auth/client/plugins` com `{ ac, roles }`.
  5. Implementar `src/policy.ts`:
     - Helper `toActorContext(session)` que normaliza `user.id`, `user.role`, `user.banned`, `user.emailVerified`.
     - Helpers `assertTaskPolicy(...)` e `assertUserAdminPolicy(...)` que chamam as funções puras de `@stack2027/contracts/abac` e lançam erro tipado de autorização quando negado.
  6. Conferir com `pnpm dlx auth@1.7.22 generate` (mesma versão do `better-auth` no `catalog:`) se o schema em `packages/db/src/schema/auth.ts` contém 100% das colunas exigidas pelo Better Auth + plugin `admin`.
- **Critério de conclusão:** `pnpm --filter @stack2027/auth check-types` verde e schema `auth.ts` validado contra a versão instalada do Better Auth.

---

### Fase 4 — Pacote `@stack2027/api` (tRPC v11 + Procedures RBAC/ABAC)

- **Arquivos alvo:**
  - `packages/api/*` (migrando e evoluindo `packages-examples/api`)
- **Passos:**
  1. Criar `packages/api/package.json` com subpaths `./context`, `./trpc`, `./routers/app`, `./routers/task`, `./routers/user`.
  2. Implementar `src/context.ts` com `Context = { db, session, actor, auth, requestHeaders }` (injetando `auth` para que `userRouter` execute `auth.api.*` respeitando hooks, hashing e regras do Better Auth).
  3. Implementar `src/trpc.ts`:
     - `t = initTRPC.context<Context>().create()` (avaliar uso de `superjson` se necessário; preferir JSON nativo + strings ISO para evitar dependência extra se não precisar).
     - `publicProcedure`
     - `protectedProcedure` (valida `ctx.session`, `ctx.actor` e `!ctx.actor.banned`)
     - `requirePermission(permissions)` (verifica `auth.api.userHasPermission` ou matriz RBAC de `@stack2027/contracts/rbac` com zero round-trip desnecessário no banco).
  4. Implementar `src/routers/task.ts`:
     - `list`: recebe filtros + paginação + ordenação (`status`, `priority`, `scope`, `q`, `page`, `pageSize`, `sortBy`, `sortDir`) compatíveis com **TanStack Table** (`manualPagination`, `manualSorting`, `manualFiltering`); filtra por `ownerId`/`assigneeId`/`visibility` no SQL conforme papel (`user` vs `admin`/`superadmin`) e retorna `{ items, total, page, pageSize, pageCount }`.
     - `getById`: valida RBAC + `assertTaskPolicy("read")`.
     - `create`: valida input via `createTaskSchema`, força `ownerId = ctx.actor.id`, restringe `assigneeId`/`isLocked` para `admin`/`superadmin`.
     - `update`: valida existência + `assertTaskPolicy("update")`, impede `user` de editar campos privilegiados.
     - `delete`: valida existência + `assertTaskPolicy("delete")`.
     - `toggleLock`: exclusivo para `admin`/`superadmin` com checagem ABAC.
  5. Implementar `src/routers/user.ts`:
     - `list`: `requirePermission({ user: ["list"] })`, suporta busca, filtro por `role`/`banned`, ordenação e paginação server-side (`{ items, total, page, pageSize, pageCount }`), sem expor campos sensíveis.
     - `create`: `requirePermission({ user: ["create"] })` + `assertUserAdminPolicy("create", undefined, input.role)` usando `ctx.auth.api.createUser`.
     - `setRole`: `requirePermission({ user: ["set-role"] })` + busca alvo no DB + `assertUserAdminPolicy("set-role", target, input.role)` + `ctx.auth.api.setRole`.
     - `toggleBan`: `requirePermission({ user: ["ban"] })` + busca alvo no DB + `assertUserAdminPolicy("ban", target)` + `ctx.auth.api.banUser`/`unbanUser`.
  6. Implementar `src/routers/app.ts` agregando `healthCheck`, `me` (retorna `actor` + resumo de permissões calculadas), `dashboard.summary` (métricas reais do usuário/sistema), `task` e `user`.
- **Critério de conclusão:** `pnpm --filter @stack2027/api check-types` verde.

---

### Fase 5 — Infraestrutura Server/SSR e Varlock no `apps/admin`

- **Arquivos alvo:**
  - `apps/admin/.env.schema` e `apps/admin/.env.example` (nunca commitar `.env` real!)
  - `apps/admin/vite.config.ts`
  - `apps/admin/package.json`
  - `apps/admin/src/server/services.ts`, `src/server/context.ts`, `src/server/middleware/auth.ts`, `src/server/functions/session.ts`
  - `apps/admin/src/lib/auth-client.ts`, `src/lib/trpc.ts`
  - `apps/admin/src/routes/api/auth/$.ts`, `src/routes/api/trpc/$.ts`
  - `apps/admin/src/router.tsx` e `src/routes/__root.tsx`
- **Passos:**
  1. Revisar o `apps/admin/.env.schema` criado no plano 000 e acrescentar variáveis que surgirem nas fases anteriores, garantindo `NODE_ENV`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DATABASE_URL` e `SEED_SUPERADMIN_EMAIL`; a senha é solicitada de forma interativa e não fica em variável de ambiente. Manter o `.env.example` com placeholders seguros.
  2. Ativar `varlockVitePlugin({ ssrInjectMode: "auto-load" })` em `apps/admin/vite.config.ts`.
  3. Instanciar `db` e `auth` em `src/server/services.ts` (server-only) e criar `createContext` para o tRPC em `src/server/context.ts`.
  4. Montar as server routes `/api/auth/$` e `/api/trpc/$` em `apps/admin/src/routes/api/`.
  5. Criar `authMiddleware` (`createMiddleware().server(...)` com `auth.api.getSession({ headers: request.headers })`) e `getSession` (`createServerFn({ method: "GET" })` — **nunca** confiar em dados vindos do cliente; retornar apenas DTO público seguro `{ user: { id, name, email, image, role, banned } } | null`).
  6. Configurar **TanStack Query + tRPC SSR** em `apps/admin/src/router.tsx` e `apps/admin/src/routes/__root.tsx`:
     - Criar `QueryClient` por requisição/router com `staleTime` adequado (ex.: `60 * 1000`), `QueryCache` com tratamento global de erro via `sonner` e `createTRPCOptionsProxy` em `src/lib/trpc.ts`.
     - Ligar `setupRouterSsrQueryIntegration({ router, queryClient })` usando `@tanstack/react-router-ssr-query` (já presente no `catalog:`).
     - Envolver o `Wrap` do router com `TRPCProvider` + `QueryClientProvider` (ou `TRPCProvider` integrado ao `QueryClient`) e incluir `ReactQueryDevtools` apenas em desenvolvimento.
     - Definir `createRootRouteWithContext<RouterAppContext>()` em `__root.tsx` (`{ queryClient, trpc }`), preservando `RootDocument`, `ThemeProvider`, `RouteNotFound01` e `RouteError01`.
  7. Importante (SSR + tRPC): em chamadas SSR durante loaders (`queryClient.ensureQueryData`), garantir que os cookies da requisição atual sejam encaminhados via headers ou server function apropriada para não perder a sessão no SSR.
- **Critério de conclusão:** `GET /api/auth/ok` e `GET /api/trpc/healthCheck` respondendo `200 OK`; `pnpm --filter admin check-types` verde.

---

### Fase 6 — Guards de Rota, Telas de Login/Cadastro e Sessão Real no Painel

- **Arquivos alvo:**
  - `apps/admin/src/routes/_admin/route.tsx`
  - `apps/admin/src/routes/_home.tsx` e `apps/admin/src/routes/_home/login.tsx`, `register.tsx`
  - `apps/admin/src/config/site.ts`
  - `packages/ui` (se algum componente compartilhado de formulário/auth block for promovido a `blocks/` ou `forms/`)
- **Passos:**
  1. **Guarda de sessão no `_admin/route.tsx`:**
     - `beforeLoad`: chama `getSession()`. Se não autenticado (ou `session.user.banned`), faz `throw redirect({ to: "/login", search: { redirect: sanitizeRedirect(location.href) } })` (tratar `isRedirect(error)` se houver `try/catch`).
     - Retornar `{ session, actor }` no contexto da rota para que todas as rotas filhas (`dashboard`, `tasks`, `users`) tenham acesso tipado ao usuário autenticado.
     - Substituir `mockAdminUser` por `session.user` real na `AppSidebar01` e no `UserMenu01` do `AppHeader01`.
     - Ligar a ação "Sair" do `UserMenu01` ao `authClient.signOut()` + `queryClient.clear()` + `router.invalidate()` + redirect para `/login`.
     - Filtrar dinamicamente os itens da sidebar exibidos na UI conforme `actor.role` (ex.: item `Usuários` em `/users` só aparece para `superadmin` e `admin` — mantendo a trava real também no `beforeLoad` de `/_admin/users.tsx` e no tRPC!).
  2. **Telas `/login` e `/register`:**
     - Validar search param `?redirect=` com função `sanitizeRedirect` (aceita apenas path relativo interno começando com `/` e diferente de `//`, prevenindo _Open Redirect_).
     - No `beforeLoad` de `/login` e `/register`: se já houver sessão válida, redirecionar para `search.redirect` ou `/dashboard`.
     - Construir formulários acessíveis com `@tanstack/react-form` + `@stack2027/contracts/auth` (`zod`) + componentes de `@stack2027/ui` (`Card`, `Field`, `Input`, `Button`, `Label`), em português do Brasil e com feedback genérico em erros de credencial (sem enumeração de contas).
  3. **Header da home pública (`_home.tsx`):**
     - Quando já autenticado, exibir ação para acessar o painel (`/dashboard`) em vez de (ou além de) "Entrar"/"Criar conta".
- **Critério de conclusão:** Usuário anônimo acessando `/dashboard`, `/tasks` ou `/users` é redirecionado para `/login?redirect=...` sem flash de conteúdo protegido e sem dados privados no HTML SSR.

---

### Fase 7 — Data Table (`@tanstack/react-table`), CRUD de Tasks (`/tasks`), Usuários (`/users`) e Dashboard

- **Arquivos alvo:**
  - `packages/ui/src/components/data-table/*` (`data-table.tsx`, `data-table-column-header.tsx`, `data-table-pagination.tsx`, `data-table-toolbar.tsx`) — usando `@tanstack/react-table` + `@stack2027/ui/components/ui/table`
  - `apps/admin/src/routes/_admin/tasks.tsx`
  - `apps/admin/src/routes/_admin/users.tsx`
  - `apps/admin/src/routes/_admin/dashboard.tsx`
  - `apps/admin/src/config/site.ts` (atualizar `/em-breve/tarefas` → `/tasks`)
  - `packages/ui/src/components/blocks/user-table.tsx` (manter compatível ou compor sobre `data-table/` sem quebrar props estáticas)
  - Remover `apps/admin/src/data/{session,users,dashboard}.ts` após migrar todas as referências.
- **Passos:**
  1. **Camada compartilhada `data-table` em `@stack2027/ui`:**
     - Substituir o placeholder `.gitkeep` em `packages/ui/src/components/data-table/` por componentes props-driven sobre `@tanstack/react-table` (sem barrel file; importar por subpath `@stack2027/ui/components/data-table/data-table`).
     - Suportar `manualPagination`, `manualSorting` e `manualFiltering`, estado vazio (`Empty`), skeleton de carregamento e acessibilidade de cabeçalhos ordenáveis (`aria-sort`).
  2. **Rota `/_admin/tasks.tsx` (TanStack Router + Query + Table + Form):**
     - Validar filtros, paginação e ordenação na URL via `validateSearch` com schema Zod (`status`, `priority`, `scope`, `q`, `page`, `pageSize`, `sortBy`, `sortDir`) — mantendo search params como única fonte de verdade.
     - `loaderDeps` + `loader`: pré-carregar `queryClient.ensureQueryData(trpc.task.list.queryOptions(deps))`.
     - No componente: usar `useQuery` / `useSuspenseQuery` com `placeholderData: keepPreviousData` (evita flicker ao paginar/filtrar) e `useReactTable` (`@tanstack/react-table`) conectado ao estado dos search params (`onSortingChange` / `onPaginationChange` atualizam a URL via `navigate`, resetando `page: 1` ao alterar filtros/busca).
     - UI seguindo o contrato do `_admin` (`<section className="space-y-6">` + `PageHeader01` sem `Container`):
       - Toolbar de filtros (busca, status, prioridade, escopo `"Minhas"` / `"Atribuídas a mim"` / `"Todas"` — última opção visível só para `admin`/`superadmin`).
       - Colunas do `@tanstack/react-table`: título, status, prioridade, visibilidade (`Privada`/`Equipe`), responsável/dono, indicador de bloqueio (`isLocked`), data limite e ações condicionadas por `canAccessTask`.
       - Modal (`Dialog`) para **Criar / Editar Task** usando `@tanstack/react-form` + `zod`:
         - Campos: `title`, `description`, `status`, `priority`, `visibility`, `dueDate`.
         - Campos visíveis apenas quando autorizados por RBAC/ABAC: `assigneeId` (select de usuários para `admin`/`superadmin`) e `isLocked`.
       - Confirmação de exclusão com `AlertDialog`.
       - Mutations via `useMutation(trpc.task.*.mutationOptions({ onSuccess: () => { queryClient.invalidateQueries({ queryKey: trpc.task.list.queryKey() }); queryClient.invalidateQueries({ queryKey: trpc.dashboard.summary.queryKey() }); } }))` + feedback via `sonner`.
  3. **Rota `/_admin/users.tsx` (TanStack Router + Query + Table):**
     - Verificar no `beforeLoad` ou no início do `loader`, antes de consultar os dados, se `actor.role === "superadmin" || actor.role === "admin"`. Se for `user`, redirecionar para `/dashboard`.
     - Configurar `validateSearch` + `loader` (`ensureQueryData`) + `useQuery` (`placeholderData: keepPreviousData`) + `useTable` (`@tanstack/react-table`) com paginação, busca e ordenação server-side.
     - Implementar ações condicionadas por `canManageUser`:
       - Modal "Novo usuário" com `@tanstack/react-form` (respeitando papéis que o ator pode criar).
       - Alterar papel (`user` ↔ `admin` somente `superadmin`, etc.).
       - Banir / Desbanir usuário com motivo e confirmação via `AlertDialog` + invalidação das queries de usuários.
  4. **Rota `/_admin/dashboard.tsx`:**
     - Pré-carregar `trpc.dashboard.summary` via `queryClient.ensureQueryData` no `loader` e consumir com `useSuspenseQuery` para exibir métricas reais do usuário logado (total de tasks, pendentes, concluídas) e métricas globais apenas quando `actor.role` tiver permissão `dashboard: ["read-global"]`.
- **Critério de conclusão:** Fluxo completo funcionando ponta a ponta no PostgreSQL: cadastro → login → criar/editar/filtrar/ordenar/paginar/concluir/excluir tasks via TanStack Query + TanStack Table → validação de isolamento entre dois usuários comuns → promoção/banimento via `superadmin`/`admin`.

---

## 5. Matriz de Verificação de Segurança e Autorização

Antes de marcar este plano como `Concluído`, o agente executor deve testar e comprovar todos os cenários abaixo:

| Cenário                                                                                            | Comportamento Esperado                                                                   |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Request SSR anônimo para `GET /dashboard`, `/tasks`, `/users`                                      | Redireciona para `/login` sem vazar dados no HTML nem no payload serializado.            |
| Chamada direta à API tRPC sem cookie (`task.list`, `task.create`, `user.list`)                     | Retorna `UNAUTHORIZED` (`401`).                                                          |
| Usuário `user` chamando `user.list` ou `user.setRole` diretamente via HTTP                         | Retorna `FORBIDDEN` (`403`).                                                             |
| Usuário `user` A tentando `task.getById` / `update` / `delete` em task privada do usuário `user` B | Retorna `FORBIDDEN` (`403`) — proteção contra IDOR.                                      |
| Usuário `user` enviando `ownerId` de outro usuário ou `isLocked: true` em `task.create`/`update`   | Servidor ignora/rejeita e mantém `ownerId === actor.id`.                                 |
| Usuário `user` tentando editar/excluir task sua marcada com `isLocked: true`                       | Retorna `FORBIDDEN` (`403`) pela regra ABAC.                                             |
| Usuário `admin` tentando alterar role ou banir `superadmin` ou outro `admin`                       | Retorna `FORBIDDEN` (`403`) pela regra ABAC de hierarquia.                               |
| Usuário `admin` tentando promover um `user` para `admin` ou `superadmin`                           | Retorna `FORBIDDEN` (`403`) — apenas `superadmin` promove acima de `user`.               |
| Usuário banido (`banned: true`) com sessão prévia fazendo request à API ou rota                    | Sessão rejeitada (`FORBIDDEN` / redirect para `/login`).                                 |
| Payload de `/register` tentando injetar `role: "superadmin"`                                       | O campo `role` é ignorado/rejeitado no schema público e o papel padrão permanece `user`. |
| Redirecionamento `/login?redirect=https://evil.com`                                                | `sanitizeRedirect` descarta URL externa e redireciona para `/dashboard` ou `/`.          |

---

## 6. Checklist Final de Aceite

- [x] `pnpm check` (`ultracite check` + `vp run -r check-types`) 100% aprovado em todo o workspace.
- [x] Testes unitários de RBAC + ABAC em `@stack2027/contracts` passando.
- [x] Migrations aplicadas e seed de `superadmin` implementado via API oficial do Better Auth (sem senhas hardcoded ou `.env` versionado).
- [x] Sem barrel files (`index.ts`) nos pacotes criados.
- [x] Dependências compartilhadas centralizadas no `catalog:` do `pnpm-workspace.yaml`.
- [x] `apps/admin/README.md` e `README.md` raiz atualizados refletindo os novos pacotes e rotas.
- [x] Nenhum commit realizado sem autorização explícita do usuário.
- [x] Matriz de segurança da seção 5 verificada cenário por cenário via SSR e HTTP.
- [x] Smoke autenticado no navegador da rota `/users` com papel `admin`/`superadmin`, cobrindo listagem e ações autorizadas.
- [x] Migration `20261209174853_dapper_blazing_skull` revisada: cria somente as tabelas e constraints plurais atuais, sem remover tabelas ou copiar dados; banco local já contém as seis tabelas esperadas.
