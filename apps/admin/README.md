# `admin` (`apps/admin`)

Aplicação administrativa **AdminSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui`.

> A infraestrutura funcional inclui PostgreSQL, Drizzle, Better Auth, RBAC/ABAC e tRPC com TanStack Query. Dashboard, tarefas e usuários consomem os routers do servidor; a camada compartilhada de tabelas fica em `@stack2027/ui`.

---

## Estrutura Atual

```text
apps/admin/
├── tsconfig.json             # Estende @stack2027/config/tsconfig.react.json
├── vite.config.ts            # Porta 3002, Tailwind Vite, TanStack Start e React
├── public/                   # Assets estáticos servidos na raiz
│   ├── banner.png            # OG/Twitter (1200x630)
│   ├── favicon.ico/.svg      # Ícone AdminSys
│   └── assets/images/        # logo light/dark, ícone, avatar e screenshots
└── src/
    ├── router.tsx            # Instância do TanStack Router
    ├── routeTree.gen.ts      # Árvore de rotas gerada automaticamente
    ├── styles/
    │   └── globals.css       # Importa @stack2027/ui/globals.css
    ├── config/
    │   └── site.ts           # Config pública + props de home, header e sidebar
    ├── lib/
    │   ├── auth-client.ts    # Cliente Better Auth
    │   └── redirect.ts       # Validação de destinos internos após autenticação
    ├── server/
    │   └── functions/
    │       └── session.ts    # DTO mínimo da sessão para guards e layouts
    └── routes/
        ├── __root.tsx        # RootDocument + createSiteHead, ThemeProvider e estados de rota
        ├── _home.tsx         # Layout pathless das páginas públicas (AppShell01 sem sidebar)
        ├── _home/
        │   ├── index.tsx     # Home: Hero01 + SectionFeatures01
        │   ├── about.tsx     # Página placeholder
        │   ├── contact.tsx   # Página placeholder
        │   ├── login.tsx     # Formulário de login com Better Auth
        │   └── register.tsx  # Formulário de cadastro com Better Auth
        └── _admin/
            ├── route.tsx     # Layout pathless: AppShell01 com sidebar, AppHeader01 e menu do usuário
            ├── dashboard.tsx # Métricas pessoais e globais via tRPC
            ├── tasks.tsx     # CRUD de tarefas com filtros, URL e paginação
            └── users.tsx     # Gestão paginada de usuários e permissões
```

---

## Rotas

- `/` — home com os mesmos blocos do SiteSys (`Hero01` + `SectionFeatures01`), acesso ao painel para usuários autenticados e ações de entrar/cadastrar para visitantes.
- `/dashboard` — métricas de tarefas pessoais e, para papéis autorizados, métricas globais; exige sessão válida.
- `/tasks` — CRUD de tarefas com filtros, ordenação e paginação na URL; permissões de leitura e mutação são verificadas pelo servidor.
- `/users` — listagem paginada, criação, alteração de papel e banimento; rota disponível a `admin` e `superadmin`, com autorização também aplicada no tRPC.
- `/login` e `/register` — formulários Better Auth padronizados com componentes compartilhados, validação Zod com feedback por campo, alternância para exibir senhas e retorno apenas para caminhos internos; erros de autenticação permanecem genéricos.

As páginas públicas usam o layout pathless `_home` com `AppShell01` sem sidebar, o mesmo padrão do SiteSys. A home carrega a sessão no servidor e mostra o acesso ao painel para usuários autenticados; visitantes veem as ações de entrar/cadastrar. No mobile, essas ações ficam no rodapé do menu (`mobileFooter`).

As rotas do painel usam o layout pathless `_admin`, que consulta a sessão antes de renderizar, redireciona anônimos e usuários banidos e disponibiliza `session`/`actor` às páginas filhas. A rota de Usuários verifica o papel no loader antes de consultar os dados; a autorização permanece também nos endpoints e procedures. O item Usuários é exibido apenas para `admin`/`superadmin`. O `UserMenu01` usa a sessão real e sua ação Sair encerra a sessão, limpa o cache de queries e invalida o router. O shell mantém colapso no desktop e drawer no mobile; páginas começam com `PageHeader01` e montam o conteúdo sem `Container`.

## Marca e metadados

`brand01Data` aponta os SVGs de `public/assets/images/logo` para o header da home e para a sidebar do painel. O `BrandLogo01` alterna `logo-dark.svg` no tema claro e `logo-light.svg` no tema escuro; na sidebar colapsada aparece só `icon.svg`. O root usa `createSiteHead` com `/banner.png` em `og:image`/`twitter:image` e registra os favicons, mantendo `robots: noindex, nofollow`; `RootDocument` centraliza `<html>`, `HeadContent` e `Scripts`.

---

## Desenvolvimento

A partir da raiz do monorepo:

```bash
pnpm --filter admin dev
```

A aplicação sobe por padrão em `http://localhost:3002`.

---

## Ambiente

O contrato das variáveis usa **Varlock** e vive em `.env.schema`: ele valida tipos, gera os tipos de `src/env.ts` e mascara valores sensíveis na saída. A lista de variáveis é a do schema — não duplique aqui.

| Arquivo        | Papel                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| `.env.schema`  | Contrato versionado (tipos, obrigatoriedade e defaults de desenvolvimento).            |
| `.env.example` | Placeholders sem segredo para quem não usa o Varlock; não é carregado automaticamente. |
| `.env.local`   | Valores locais e segredos reais, ignorado pelo Git. Use este arquivo em vez de `.env`. |
| `src/env.ts`   | Tipos gerados pelo Varlock, ignorados pelo Git.                                        |

Precedência de carga: `.env.schema` < `.env` < `.env.local` < `.env.[NODE_ENV]` < `.env.[NODE_ENV].local` < `process.env`.

Crie o `.env.local` a partir do exemplo e preencha `BETTER_AUTH_SECRET` com ao menos 32 caracteres e `SEED_SUPERADMIN_EMAIL`. A senha do primeiro `superadmin` é solicitada de forma interativa pelo CLI do Better Auth e não fica armazenada no arquivo de ambiente.

```bash
cp apps/admin/.env.example apps/admin/.env.local
```

Valide o contrato a partir da raiz:

```bash
pnpm exec varlock load -p apps/admin
```

## Testes

- `pnpm --filter admin test` — testes unitários do app (quando existirem; exclui `e2e/`).
- `pnpm --filter admin test:e2e` — Playwright/Chromium. O config faz `build` + `preview` em `3002` e espera `http://localhost:3002`.
- Pré-requisitos do E2E: banco local saudável, migrations aplicadas (`pnpm --filter @stack2027/db db:migrate`) e browser Playwright instalado (`pnpm --filter admin exec playwright install chromium`; em Linux, use `--with-deps` quando faltarem libs do sistema).
- Os testes E2E criam/limpam dados de fixture no banco e usam apenas valores locais de teste.

## Banco de Dados Local

O PostgreSQL de desenvolvimento é definido em [`packages/db/docker-compose.yml`](../../packages/db/docker-compose.yml): imagem `postgres:18`, container `stack2027-postgres`, database `stack2027`, usuário `postgres`, porta `5432`, volume `stack2027_postgres_data` e healthcheck via `pg_isready`. O `DATABASE_URL` correspondente é o default do `.env.schema`.

| Comando         | Efeito                                                    |
| --------------- | --------------------------------------------------------- |
| `pnpm db:start` | Sobe o container em background e dispara o healthcheck.   |
| `pnpm db:stop`  | Para o container sem remover os dados.                    |
| `pnpm db:down`  | Remove o container e a rede; o volume de dados permanece. |
| `pnpm db:logs`  | Acompanha os logs do Postgres.                            |

O schema Drizzle, as migrations e o seed pertencem ao [plano 001](../../plans/001-admin-auth-rbac-abac-tasks.md).

> **Atenção:** a migration `20261209174853_dapper_blazing_skull` cria as tabelas plurais atuais sem remover registros. Para banco legado com schemas singulares, prepare uma migração de dados explícita e um backup revisado antes de aplicar mudanças novas. Consulte o [README de `@stack2027/db`](../../packages/db/README.md).

Depois de aplicar as migrations, crie o primeiro `superadmin` usando a API oficial do Better Auth:

```bash
pnpm --filter @stack2027/db db:migrate
pnpm --filter admin run auth:seed-superadmin
```

Se a conta já existir como `superadmin`, o comando não altera o banco. Se o e-mail existir com outro papel, o seed falha sem promovê-lo; para outros usuários já cadastrados, o CLI pede confirmação. A senha é solicitada de forma interativa e não é passada como argumento do processo.

---

## Scripts Disponíveis

- `pnpm run auth:generate` — gera o schema de Better Auth a partir da configuração do app
- `pnpm run auth:seed-superadmin` — cria o primeiro `superadmin` via Better Auth Admin CLI; requer `SEED_SUPERADMIN_EMAIL` e pede a senha interativamente
- `pnpm run dev` — inicia o servidor de desenvolvimento (`vp dev`)
- `pnpm run env:generate` — gera `src/env.ts` a partir de `.env.schema`
- `pnpm run build` — gera o build de cliente e servidor (`vp build`)
- `pnpm run serve` — pré-visualiza o build de produção (`vp preview`)
- `pnpm run check-types` — executa build de rotas/tipos e `tsc --noEmit`
- `pnpm run test` — executa testes unitários do workspace (quando existirem; exclui `e2e/`)
- `pnpm run test:e2e` — executa E2E com Playwright/Chromium (`build` + `preview` em `3002`)

---

## Convenções e Evolução

- Componentes visuais compartilhados ficam em `packages/ui`; páginas específicas deste app ficam em `src/`. Consultas e mutações das rotas passam por tRPC/TanStack Query.
- `src/config/site.ts` é a fonte da verdade dos dados públicos do AdminSys. É incluída no bundle do cliente: nunca inserir secrets, tokens, dados privados ou informações de tenant.
- A camada `data-table` compartilhada usa TanStack Table e as primitivas de tabela do design system; filtros, ordenação e paginação das telas são sincronizados com a URL e enviados ao servidor.
