# Plano de Arquitetura e Implementação — `stack2027`

> **Objetivo:** Construir em `/home/masksysdev/projects-node-2027/stack2027` o boilerplate definitivo para novos projetos, consolidando o que funcionou melhor em `bettertstack2027` e nos experimentos de `tanstack/`, com arquitetura desacoplada, tipagem ponta a ponta, segurança por padrão e DX pronta para produção.

---

## 1. Decisões Definidas

- **Localização e segurança:** criação limpa em `stack2027/`, preservando `bettertstack2027/`, `betterstack/`, `examples/` e `tanstack/` intactos como referência durante a construção.
- **Topologia de apps (`apps/*`):**
  - `apps/server` (`:3000`): host dedicado de API (tRPC), Autenticação (Better Auth) e healthchecks.
  - `apps/web` (`:3001`): aplicação pública e área autenticada do usuário final (TanStack Start + SSR).
  - `apps/admin` (`:3002`): painel administrativo separado (TanStack Start + SSR), protegido por RBAC.
  - `apps/docs` (`:4000`): documentação viva com Fumadocs + TanStack Start, alinhada ao `catalog:` da raiz.
- **Autorização e Identidade:** Better Auth com suporte a RBAC base (`user`, `admin`, `superadmin`), telas de autenticação prontas e validação estrita no servidor via middlewares tRPC.
- **Núcleo de UI, Formulários e Tabelas:** `@stack2027/ui` baseado em `shadcn/ui` (`base-nova` / `@base-ui/react`) + Tailwind CSS v4, reaproveitando os shells/layouts de `bettertstack2027` e adicionando abstrações para `@tanstack/react-form` e `@tanstack/react-table`.
- **Qualidade, i18n e Automação:**
  - Internacionalização (`pt-BR` e `en`) via `@inlang/paraglide-js`.
  - Testes automatizados (`vitest` / `vp test` + `@testing-library/react`).
  - Pipeline de CI (GitHub Actions) e script/guia de bootstrap para iniciar novos projetos a partir do boilerplate.
- **Idioma (padrão do workspace):** código-fonte e identificadores em **inglês**; comentários no código e documentação em **português do Brasil**.

---

## 2. Arquitetura Alvo do Monorepo

```text
stack2027/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Lint, format, check-types, testes e build
├── apps/
│   ├── server/                    # Host dedicado da API tRPC, Better Auth e /health
│   ├── web/                       # App principal (SSR, rotas públicas + área do usuário)
│   ├── admin/                     # Painel administrativo (SSR + guarda RBAC)
│   └── docs/                      # Fumadocs (guia do boilerplate + docs de produto)
├── packages/
│   ├── api/                       # Routers tRPC, context e middlewares RBAC
│   ├── auth/                      # Instância Better Auth, tipos de sessão e helpers de role
│   ├── config/                    # tsconfig.base.json e presets compartilhados
│   ├── contracts/                 # Schemas Zod compartilhados, roles e erros de domínio
│   ├── db/                        # Drizzle ORM, PostgreSQL, migrations, seed e docker-compose
│   └── ui/                        # Design system (Base UI + shadcn), layouts, Form e DataTable
├── scripts/
│   └── bootstrap.mjs              # Script para renomear @stack2027/* e preparar novo projeto
├── biome.json                     # Preset Ultracite/Biome
├── bunfig.toml                    # Desabilita auto-env conflitante (Varlock assume)
├── package.json                   # Scripts orquestrados via Vite+ (`vp`)
├── pnpm-workspace.yaml            # Workspaces + `catalog:` único de versões
├── tsconfig.json
└── vite.config.ts                 # Configuração raiz do Vite+ (lint, fmt, staged, test)
```

### Grafo de Dependências entre Camadas

```mermaid
flowchart LR
  web["apps/web (:3001)"] --> ui["@stack2027/ui"]
  web --> contracts["@stack2027/contracts"]
  web --> apiTypes["@stack2027/api (tipos AppRouter)"]

  admin["apps/admin (:3002)"] --> ui
  admin --> contracts
  admin --> apiTypes

  server["apps/server (:3000)"] --> api["@stack2027/api"]
  server --> auth["@stack2027/auth"]
  server --> db["@stack2027/db"]
  server --> contracts

  api --> auth
  api --> db
  api --> contracts

  auth --> db
  auth --> contracts

  docs["apps/docs (:4000)"] --> config["@stack2027/config"]
```

> **Regra de fronteira:** `apps/web` e `apps/admin` **nunca** importam `@stack2027/db` nem instâncias de servidor de `@stack2027/auth`. Eles consomem apenas tipos do `AppRouter` (`@stack2027/api`), contratos (`@stack2027/contracts`), clientes HTTP/Better Auth e componentes de `@stack2027/ui`.

---

## 3. Especificação Técnica por Pilar

### 3.1. Tooling, Versões e Variáveis de Ambiente

- **Gerenciador e Runner:** `pnpm` com `catalog:` único em `pnpm-workspace.yaml` (corrigindo a divergência atual de `apps/docs`, garantindo que `typescript`, `vite`, `@tanstack/*`, `zod`, `tailwindcss`, `react` e `@biomejs/biome` sigam versões alinhadas).
- **Vite+ (`vp`):** centraliza `vp run -r dev`, `vp run -r build`, `vp check`, `vp lint`, `vp fmt`, `vp staged` e `vp test` (ou `vitest`).
- **Qualidade de código:** `ultracite` + `@biomejs/biome` + `husky` no `pre-commit`.
- **Varlock (`.env.schema`):**
  - `apps/server/.env.schema`: `NODE_ENV`, `PORT`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `WEB_URL`, `ADMIN_URL` (para `trustedOrigins` e CORS).
  - `apps/web/.env.schema` e `apps/admin/.env.schema`: `NODE_ENV`, `PUBLIC_SERVER_URL` / `SERVER_URL` (SSR + cliente), URLs públicas da aplicação.
  - `packages/db/.env.schema`: importa `DATABASE_URL` para comandos isolados (`db:generate`, `db:migrate`, `db:seed`).
  - `.env.example` na raiz/apps e script `env:generate` para gerar tipos com `varlock codegen`.

### 3.2. Banco de Dados (`@stack2027/db`)

- **Stack:** PostgreSQL via `docker-compose.yml` + `drizzle-orm` + `pg` + `drizzle-kit`.
- **Estrutura limpa:**
  - `src/schema/auth.ts`: tabelas geradas/mantidas para Better Auth (incluindo campos de `role`, `banned`, `banReason`, `banExpires` do plugin `admin`).
  - `src/relations.ts` e `src/index.ts` usando `createDb(env)` com injeção explícita da connection string.
  - `src/seed.ts`: script idempotente (`pnpm db:seed`) para criar usuário `superadmin` inicial em ambiente de desenvolvimento a partir de variáveis explícitas (sem credenciais hardcoded em produção).
- **Fluxo de migração:** `db:generate` e `db:migrate` versionados para produção; `db:push` restrito a prototipagem local.

### 3.3. Identidade e Autorização (`@stack2027/auth` + `@stack2027/contracts`)

- **Roles definidos em `@stack2027/contracts`:**
  - `ROLES = ["user", "admin", "superadmin"] as const` com hierarquia clara e tipada.
- **Better Auth (`@stack2027/auth`):**
  - `createAuth(env, database)` com `drizzleAdapter`.
  - `emailAndPassword: { enabled: true }` e plugin `admin()` do Better Auth configurado com `defaultRole: "user"` e papéis `user`, `admin`, `superadmin`.
  - `trustedOrigins`: lista explícita vinda de `env` (`WEB_URL`, `ADMIN_URL`, `BETTER_AUTH_URL`).
  - Configuração de cookies compatível com múltiplos apps no mesmo domínio raiz em produção (`crossSubDomainCookies` opcional via env) e `localhost` em desenvolvimento.
  - Exporta também helper `createAuthClient` / tipos de sessão compartilháveis com `web` e `admin`.

### 3.4. API e Host Dedicado (`@stack2027/api` + `apps/server`)

- **Middlewares tRPC em `@stack2027/api`:**
  - `publicProcedure`: acesso aberto.
  - `protectedProcedure`: exige `ctx.session` válida (`UNAUTHORIZED`).
  - `requireRole(allowedRoles)` + atalhos `adminProcedure` (`admin` ou `superadmin`) e `superadminProcedure` (`superadmin`) retornando `FORBIDDEN` quando sem permissão.
- **Routers iniciais mínimos (fáceis de remover/expandir):**
  - `health`: `ping` e verificação de conectividade com o banco.
  - `viewer`: retorna sessão e perfil atual.
  - `admin.users`: listagem paginada (para alimentar a `DataTable` de exemplo no `apps/admin`), criação/alteração de role (protegida por `adminProcedure`/`superadminProcedure`, impedindo auto-escalada de privilégio).
- **Host `apps/server`:**
  - Exposição de:
    - `/api/auth/*` (handler do Better Auth)
    - `/trpc/*` (handler do tRPC)
    - `/health` e `/ready` (status da aplicação e conexão PostgreSQL)
  - Configuração estrita de **CORS** com `Access-Control-Allow-Credentials: true` aceitando apenas `WEB_URL` e `ADMIN_URL`.
  - Logging estruturado de requisições e tratamento de erros sem vazar stack traces em produção.

### 3.5. Design System (`@stack2027/ui`)

- **Reaproveitamento direto de `bettertstack2027/packages/ui`:**
  - Primitivas `shadcn/ui` (`base-nova` sobre `@base-ui/react`), tokens em `globals.css`, `ThemeProvider`, `DropdownTheme`, `Toaster` (`sonner`).
  - Shells e layouts compartilhados: `WebShell01`, `AdminShell01` / `AdminShell02`, `Navbar01`, `AdminNavbar02`, `Footer01`, `DropdownUser`, `SidebarNavUser`.
- **Adições planejadas:**
  - **Camada de Formulários (`@tanstack/react-form`):** componentes integrados ao `Field` / `Input` / `Select` / `Checkbox` de `@stack2027/ui` com validação Zod nativa e exibição padronizada de erros.
  - **Camada de Tabelas (`@tanstack/react-table`):** componente `DataTable` genérico com ordenação, filtros, paginação, estados de loading (`Skeleton`) e estado vazio (`Empty`).
  - **Telas/Blocos de Auth reutilizáveis:** formulários de Login, Cadastro e estado de Sessão/Acesso Negado compartilháveis entre `web` e `admin`.
  - **Configuração de Registry (`registry.json`):** estrutura compatível com `shadcn` CLI caso queira distribuir blocos internamente no futuro.

### 3.6. Aplicações Clientes (`apps/web` e `apps/admin`) e i18n

- **Integração SSR + Cliente com `apps/server`:**
  - Cliente tRPC + `@tanstack/react-query` configurado no `router.tsx` (SSR Query integration).
  - Nos loaders/`beforeLoad` do servidor (TanStack Start), encaminhamento dos headers/cookies da requisição recebida para `apps/server` ao buscar a sessão, garantindo proteção de rota já no SSR (sem flash de tela privada).
- **`apps/web`:**
  - Rotas públicas com `WebShell01` (`/`, `/about`, `/login`, `/register`).
  - Área autenticada (`/app` ou `/dashboard`) protegida por sessão.
- **`apps/admin`:**
  - Guarda global exigindo sessão com papel `admin` ou `superadmin` (redirecionamento para login ou tela `403` se for `user` comum).
  - Layout com `AdminShell01` + página inicial de Dashboard e página de Usuários consumindo `admin.users` com `DataTable` e formulário de edição com TanStack Form.
- **Internacionalização (Paraglide):**
  - `@inlang/paraglide-js` integrado via `paraglideVitePlugin` em `apps/web` e `apps/admin` (ou pacote compartilhado `@stack2027/i18n`).
  - Idiomas iniciais: `pt-BR` (base) e `en`, com seletor de idioma no header/navbar e mensagens tipadas.

### 3.7. Documentação (`apps/docs`)

- Migrar Fumadocs (`fumadocs-core`, `fumadocs-mdx`, `@fumadocs/base-ui`) para `apps/docs` usando versões do `catalog:` (`vite`, `typescript`, `@tanstack/*`, `tailwindcss`, `lucide-react`) e scripts padronizados (`vp check`, `vp build`, `check-types`).
- Conteúdo inicial documentando:
  - Como subir o ambiente local (`docker`, `varlock`, `db:migrate`, `db:seed`, `dev`).
  - Mapa de pacotes e fronteiras do monorepo.
  - Guia de como adicionar novas tabelas, routers tRPC, permissões RBAC e páginas i18n.
  - Como usar o script de bootstrap para iniciar um novo produto.

### 3.8. Testes, CI e Bootstrap

- **Testes automatizados (`vitest` / `vp test`):**
  - `@stack2027/contracts` e `@stack2027/api`: testes unitários de validação Zod e testes de integração de procedimentos tRPC cobrindo **cenários permitidos e negados** (sem sessão, `user` tentando rota `admin`, `admin` tentando rota `superadmin`).
  - `@stack2027/ui` / `apps/web`: testes de renderização e interação com `@testing-library/react` + `jsdom` (ex.: formulário de login e `DataTable`).
- **CI (`.github/workflows/ci.yml`):**
  - Instalação determinística (`pnpm install --frozen-lockfile`), `pnpm check` (Ultracite/Biome + `check-types`), `pnpm test` e `pnpm build`.
- **Bootstrap de novos projetos (`scripts/bootstrap.mjs`):**
  - Script interativo (ou via flags) que, ao clonar o `stack2027`, substitui `@stack2027/` pelo nome do novo projeto, atualiza `package.json`, `components.json`, `.env` iniciais e limpa exemplos opcionais se desejado.

---

## 4. Etapas de Implementação

### Fase 1 — Fundação do Monorepo e Tooling

- [ ] Criar estrutura raiz em `stack2027/` com `pnpm-workspace.yaml` (`catalog:` único), `package.json`, `vite.config.ts`, `biome.json`, `tsconfig.json`, `bunfig.toml` e `.husky/`.
- [ ] Criar `@stack2027/config` (`tsconfig.base.json` e presets) e `@stack2027/contracts` (roles RBAC, tipos base e schemas comuns).
- **Aceite:** `pnpm install` e `pnpm check` executam sem erros na raiz.

### Fase 2 — Banco de Dados e Ambiente (`@stack2027/db`)

- [ ] Configurar `@stack2027/db` com `docker-compose.yml` (PostgreSQL), `drizzle.config.ts`, `.env.schema` (Varlock), schema de autenticação (`auth.ts`), `relations.ts` e `seed.ts`.
- [ ] Gerar migration inicial revisável e validar `db:start`, `db:migrate` e `db:seed`.
- **Aceite:** banco sobe via Docker, migration inicial aplica limpa e seed cria o `superadmin` de desenvolvimento.

### Fase 3 — Autenticação, API e `apps/server`

- [ ] Implementar `@stack2027/auth` (`createAuth` com plugin `admin` e roles tipados + client factory).
- [ ] Implementar `@stack2027/api` (`context`, `publicProcedure`, `protectedProcedure`, `adminProcedure`, `superadminProcedure`, routers `health`, `viewer` e `admin.users`).
- [ ] Criar `apps/server` expondo `/api/auth/*`, `/trpc/*`, `/health`, `/ready` com CORS, `trustedOrigins` e Varlock.
- **Aceite:** `apps/server` sobe em `:3000`, responde `/health`, autentica via Better Auth e bloqueia rotas protegidas/admin quando não autorizado.

### Fase 4 — Design System (`@stack2027/ui`)

- [ ] Migrar e organizar componentes Base UI + layouts/shells (`web-shell-01`, `admin-shell-01/02`, `navbar`, `footer`, `auth/*`, `theme-provider`) de `bettertstack2027/packages/ui`.
- [ ] Integrar `@tanstack/react-form` (componentes de campo e helpers) e `@tanstack/react-table` (`DataTable` reutilizável).
- [ ] Adicionar `registry.json` base e validar build/typecheck do pacote.
- **Aceite:** `packages/ui` passa em `check-types` e `vp check` sem dependências circulares ou imports de app específico.

### Fase 5 — Apps Clientes (`apps/web` e `apps/admin`) + i18n

- [ ] Configurar `apps/web` (`:3001`) com TanStack Start, integração tRPC + TanStack Query (SSR + client), Better Auth client, telas `/login` e `/register`, `WebShell01` e Paraglide i18n (`pt-BR`, `en`).
- [ ] Configurar `apps/admin` (`:3002`) com TanStack Start, guarda RBAC (`admin`/`superadmin`) no SSR e cliente, `AdminShell01`, dashboard inicial e CRUD/listagem de usuários usando `DataTable` + TanStack Form + Paraglide i18n.
- **Aceite:** login realizado em `web` ou `admin` valida sessão no `apps/server`; usuário comum não acessa `admin`; troca de idioma funciona em ambos os apps.

### Fase 6 — Documentação (`apps/docs`)

- [ ] Migrar Fumadocs para `apps/docs` (`:4000`) alinhado às versões do `catalog:` e aos scripts `vp`.
- [ ] Escrever documentação inicial do boilerplate (arquitetura, setup, RBAC, i18n, UI, deploy e bootstrap).
- **Aceite:** `apps/docs` constrói (`build`) e valida tipos (`check-types`) dentro do monorepo unificado.

### Fase 7 — Testes, CI e Bootstrap

- [ ] Configurar `vitest` / `vp test` nos pacotes (`contracts`, `api`, `ui`) e apps, incluindo testes negativos de autorização RBAC.
- [ ] Criar `.github/workflows/ci.yml` executando `check`, `check-types`, `test` e `build`.
- [ ] Criar `scripts/bootstrap.mjs` e documentar o fluxo de clonagem para novos projetos.
- **Aceite:** `pnpm check`, `pnpm test` e `pnpm build` passam 100% em todos os workspaces.

---

## 5. Detalhes Pendentes de Confirmação Antes da Execução

1. **Engine HTTP do `apps/server`:** Hono (leve e direto para API/Auth/CORS/middlewares) ou TanStack Start / Nitro server-only (mesmo ecossistema dos frontends)?
2. **Organização das mensagens Paraglide (`i18n`):** centralizar em um pacote `@stack2027/i18n` compartilhado entre `web` e `admin` ou manter catálogos independentes por app?
