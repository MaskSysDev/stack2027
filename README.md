# stack2027

Boilerplate em monorepo criado para iniciar novos projetos com **TypeScript**, **React**, **TanStack Start**, **Tailwind CSS v4**, **shadcn/ui (Base UI)**, **Vite+** e **Ultracite / Biome**.

> A implementação está sendo feita de forma gradual: os diretórios `apps-examples/` e `packages-examples/` permanecem apenas como referência fora do `pnpm-workspace.yaml` enquanto os módulos principais são estruturados.

---

## Estrutura Atual

```text
stack2027/
├── apps/
│   ├── web/                  # SiteSys — site público (TanStack Start + React)
│   └── admin/                # AdminSys — home pública + painel com Better Auth e tRPC
├── packages/
│   ├── config/               # Presets compartilhados de TypeScript (base, react, node)
│   ├── contracts/            # Contratos puros (zod, RBAC/ABAC, schemas de tasks/users)
│   ├── db/                   # PostgreSQL + schemas, relações e cliente Drizzle
│   ├── ui/                   # Design System compartilhado (shadcn/ui sobre Base UI)
│   ├── auth/                 # Better Auth, RBAC e ponte ABAC
│   └── api/                  # Procedures e routers tRPC
├── apps-examples/            # Referências de apps para migração gradual
└── packages-examples/        # Referências de pacotes (api, auth, db) para migração gradual
```

### Documentação por Workspace

- **[apps/web/README.md](./apps/web/README.md)** — SiteSys em TanStack Start (`http://localhost:3001`)
- **[apps/admin/README.md](./apps/admin/README.md)** — AdminSys em TanStack Start (`http://localhost:3002`)
- **[packages/config/README.md](./packages/config/README.md)** — presets de TypeScript (`base`, `react`, `node`)
- **[packages/contracts/README.md](./packages/contracts/README.md)** — contratos puros, RBAC/ABAC e schemas
- **[packages/db/README.md](./packages/db/README.md)** — PostgreSQL local e acesso tipado via Drizzle
- **[packages/ui/README.md](./packages/ui/README.md)** — design system `@stack2027/ui`, camadas e importações
- **[packages/auth/README.md](./packages/auth/README.md)** — Better Auth e adaptadores RBAC/ABAC
- **[packages/api/README.md](./packages/api/README.md)** — contexto e routers tRPC do AdminSys

### Evolução Planejada

À medida que o boilerplate avançar, os seguintes módulos serão adicionados gradualmente (conforme [plans/README.md](./plans/README.md)):

- **Packages:** `contracts`, `db`, `auth` e `api` já estão estruturados; a implementação da Fase 7 conecta o CRUD de tarefas, a gestão de usuários e as métricas do dashboard do AdminSys.
- **Apps:** `server` (host dedicado da API/Auth) e `docs` (Fumadocs) continuam planejados; `admin` integra Better Auth, tRPC e TanStack Query nas rotas protegidas de dashboard, tarefas e usuários.
- **Variáveis de ambiente:** o `apps/admin` já usa **Varlock** (`apps/admin/.env.schema`); os demais pacotes importam esse contrato quando precisarem de variáveis.

### Convenção de nomes do banco

Novas tabelas físicas usam nomes em inglês, `snake_case` e no plural; arquivos dedicados ao schema de uma tabela também usam o nome plural (`tasks.ts`). O schema de Better Auth mantém as chaves de modelo singulares exigidas pelo adapter e mapeia essas chaves às tabelas físicas plurais. Consulte [AGENTS.md](./AGENTS.md) e o [README de `@stack2027/db`](./packages/db/README.md).

---

## Primeiros Passos

Use a versão do Node indicada em [`.nvmrc`](./.nvmrc) (`>=26 <27`) e o pnpm fixado em `packageManager`.

Instale as dependências a partir da raiz:

```bash
pnpm install
```

Inicie o servidor de desenvolvimento da aplicação web (`http://localhost:3001`):

```bash
pnpm run dev:web
```

Para o banco local do AdminSys (requer Docker em execução):

```bash
pnpm db:start
```

Após o banco ficar saudável, aplique as migrations e crie o primeiro `superadmin`:

> **Atenção:** antes de aplicar migrations em um banco existente, revise a migration atual em `packages/db/src/migrations/` e prepare uma migração de dados com backup quando houver schemas ou tabelas legadas.

```bash
pnpm --filter @stack2027/db db:migrate
pnpm --filter admin run auth:seed-superadmin
```

O seed usa a API oficial do Better Auth; informe `SEED_SUPERADMIN_EMAIL` no `.env.local` do AdminSys. A senha é solicitada interativamente e não deve ser versionada.

---

## Design System (`@stack2027/ui`)

O pacote `@stack2027/ui` organiza os componentes por **camada e responsabilidade**, mantendo no máximo 1 a 2 níveis abaixo de `src/components/` e **sem barrel files (`index.ts`)**, em conformidade com a regra `noBarrelFile` do Ultracite.

```text
packages/ui/src/
├── styles/
│   └── globals.css           # Tokens de design, tema claro/escuro e diretivas Tailwind v4
├── lib/
│   └── utils.ts              # Utilitário `cn`
├── hooks/                    # Hooks reutilizáveis de UI
└── components/
    ├── ui/                   # Primitivas puras do shadcn CLI (Base UI) — ex.: button.tsx
    ├── providers/            # Contextos globais de UI — ex.: theme-provider.tsx
    ├── controls/             # Controles reutilizáveis independentes de layout — ex.: theme-toggle.tsx
    ├── layouts/              # Peças estruturais de página (navbars, sidebars, footers, shells)
    ├── forms/                # Componentes compartilhados de formulário (auth e campos)
    ├── data-table/           # Componentes de tabela com TanStack Table
    └── blocks/               # Blocos compostos compartilhados (conteúdo de páginas, estados vazios)
```

### Regras de organização

1. **`ui/` é exclusivo do `shadcn` CLI:** adicione novas primitivas a partir da raiz do monorepo com:

   ```bash
   npx shadcn@latest add dialog input table -c packages/ui
   ```
2. **Controles independentes vão para `controls/`:** componentes como `ThemeToggle`, futuros seletores de tema ou idioma (`locale-switcher`) ficam em `controls/` em vez de serem divididos pelo tipo visual (_toggle_ vs. _dropdown_).
3. **Estrutura de página vai para `layouts/`:** navbars, headers, footers, sidebars e shells ficam em `layouts/`. Só crie subpastas internas quando um bloco crescer (ex.: `layouts/sidebar/` com vários arquivos auxiliares).
4. **Blocos específicos de um único produto** devem ficar dentro do próprio app consumidor (ex.: `apps/web/src/components`), nunca em `packages/ui`.

### Como importar

```tsx
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { Button } from "@stack2027/ui/components/ui/button";
```

---

## Tooling, Lint e Formatação

Para evitar conflitos entre ferramentas, o repositório adota papéis bem definidos:

- **Ultracite + Biome (`biome.json`):** única fonte de verdade para **lint e formatação** (inclusive no hook `.husky/pre-commit`).
- **Vite+ (`vp`):** orquestrador de **dev, build e task runner** (`vp run -r ...`).
- **Idioma do código:** identificadores e código em **inglês**; comentários e documentação em **português do Brasil**.

### Documentação e tipos

- **TypeScript é a fonte da verdade dos tipos:** contratos, enums e assinaturas ficam no código; READMEs e planos referenciam esses símbolos em vez de duplicá-los.
- **Comentários e JSDoc em português do Brasil** explicam decisões, invariantes e edge cases; identificadores e código ficam em inglês.
- **READMEs sempre atualizados:** qualquer mudança em comandos, rotas, variáveis de ambiente ou estrutura atualiza a documentação na mesma entrega.

---

## Scripts Disponíveis

- `pnpm run dev` — inicia os apps do workspace em modo desenvolvimento
- `pnpm run dev:web` — inicia apenas o app `web` (3001)
- `pnpm run dev:admin` — inicia apenas o app `admin` (3002)
- `pnpm run build` — gera o build de produção de todos os apps
- `pnpm run check` — executa `ultracite check` e `check-types` em todo o workspace
- `pnpm run check-types` — valida tipos TypeScript em todos os pacotes e apps
- `pnpm test` — executa os testes definidos nos workspaces (`vp test`)
- `pnpm run test:watch` — executa testes em modo watch
- `pnpm run test:e2e` — executa smoke/E2E do `admin` e do `web` (Playwright + Chromium)
- `pnpm db:start` — sobe o PostgreSQL local (`packages/db/docker-compose.yml`) em background
- `pnpm db:stop` — para o PostgreSQL local sem remover os dados
- `pnpm db:down` — remove o container do PostgreSQL; o volume de dados permanece
- `pnpm db:logs` — acompanha os logs do PostgreSQL
- `pnpm db:studio` — abre o Drizzle Studio conectado ao banco local
- `pnpm run lint` — executa verificações de lint/formatação (`ultracite check`)
- `pnpm run format` / `pnpm run fix` — corrige formatação e lint (`ultracite fix`)
- `pnpm run prepare` — inicializa os hooks do Git com Husky
