# `admin` (`apps/admin`)

Aplicação administrativa **AdminSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui`.

> A infraestrutura funcional já inclui PostgreSQL, Drizzle, Better Auth, RBAC/ABAC e tRPC com TanStack Query. As telas ainda podem usar dados estáticos em `src/data/` até a migração completa das rotas prevista no plano 001.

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
    ├── data/
    │   ├── dashboard.ts      # Indicadores estáticos do dashboard
    │   ├── session.ts        # Usuário fictício da sidebar e do header
    │   └── users.ts          # Usuários fictícios da tabela
    └── routes/
        ├── __root.tsx        # RootDocument + createSiteHead, ThemeProvider e estados de rota
        ├── _home.tsx         # Layout pathless das páginas públicas (AppShell01 sem sidebar)
        ├── _home/
        │   ├── index.tsx     # Home: Hero01 + SectionFeatures01
        │   ├── about.tsx     # Página placeholder
        │   ├── contact.tsx   # Página placeholder
        │   ├── login.tsx     # Placeholder da ação de entrar
        │   └── register.tsx  # Placeholder da ação de cadastrar
        └── _admin/
            ├── route.tsx     # Layout pathless: AppShell01 com sidebar, AppHeader01 e menu do usuário
            ├── dashboard.tsx # Indicadores (PageHeader01 + AdminStatCard)
            └── users.tsx     # Gestão de usuários (PageHeader01 + UserTable)
```

---

## Rotas

- `/` — home com os mesmos blocos do SiteSys (`Hero01` + `SectionFeatures01`), entrada para o painel e ações de entrar/cadastrar no header.
- `/dashboard` — cards de indicadores com placeholders para valores ausentes.
- `/users` — tabela de usuários com estado vazio e campos ausentes preenchidos por `—`.
- `/login` e `/register` — placeholders das ações de conta exibidas no header da home; serão substituídos quando houver autenticação.

As páginas públicas usam o layout pathless `_home` com `AppShell01` sem sidebar, o mesmo padrão do SiteSys; a home usa `HeaderAuthActions01` no header, com rotas e rótulos em `authActions01Data`. No mobile, as ações de conta saem do header e ficam empilhadas no rodapé do menu (`mobileFooter`), enquanto o desktop mantém os links ao lado do `ThemeToggle`. `/login` e `/register` são placeholders dentro desse layout, com o mesmo header/footer público e sem sidebar.

As rotas do painel usam o layout pathless `_admin` com `AppShell01`: a rota monta os slots `header`/`sidebar` e controla colapso no desktop e drawer no mobile (fechamento por `Esc`, overlay ou navegação). O `AppHeader01` compõe `HeaderBar01` + `Navbar01`, com ações `ghost`/`icon`; o `UserMenu01` aparece no rodapé da sidebar e como dropdown no header, com as mesmas ações. Páginas do painel começam com `PageHeader01` e montam o conteúdo sem `Container` — o shell já entrega largura e padding.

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

Crie o `.env.local` a partir do exemplo e preencha os segredos (`BETTER_AUTH_SECRET` com 32+ caracteres e as credenciais de seed):

```bash
cp apps/admin/.env.example apps/admin/.env.local
```

Valide o contrato a partir da raiz:

```bash
pnpm exec varlock load -p apps/admin
```

## Banco de Dados Local

O PostgreSQL de desenvolvimento é definido em [`packages/db/docker-compose.yml`](../../packages/db/docker-compose.yml): imagem `postgres:18`, container `stack2027-postgres`, database `stack2027`, usuário `postgres`, porta `5432`, volume `stack2027_postgres_data` e healthcheck via `pg_isready`. O `DATABASE_URL` correspondente é o default do `.env.schema`.

| Comando         | Efeito                                                    |
| --------------- | --------------------------------------------------------- |
| `pnpm db:start` | Sobe o container em background e dispara o healthcheck.   |
| `pnpm db:stop`  | Para o container sem remover os dados.                    |
| `pnpm db:down`  | Remove o container e a rede; o volume de dados permanece. |
| `pnpm db:logs`  | Acompanha os logs do Postgres.                            |

O schema Drizzle, as migrations e o seed pertencem ao [plano 001](../../plans/001-admin-auth-rbac-abac-tasks.md).

---

## Scripts Disponíveis

- `pnpm run auth:generate` — gera o schema de Better Auth a partir da configuração do app
- `pnpm run dev` — inicia o servidor de desenvolvimento (`vp dev`)
- `pnpm run env:generate` — gera `src/env.ts` a partir de `.env.schema`
- `pnpm run build` — gera o build de cliente e servidor (`vp build`)
- `pnpm run serve` — pré-visualiza o build de produção (`vp preview`)
- `pnpm run check-types` — executa build de rotas/tipos e `tsc --noEmit`

---

## Convenções e Evolução

- Componentes visuais compartilhados ficam em `packages/ui`; dados e páginas específicas deste app ficam em `src/`.
- `src/config/site.ts` é a fonte da verdade dos dados públicos do AdminSys. É incluída no bundle do cliente: nunca inserir secrets, tokens, dados privados ou informações de tenant.
- Todos os componentes recebem dados por props. Quando a API/RBAC existirem, substitua `src/data/` por loaders tRPC e adicione a guarda de sessão no layout `_admin`.
