# `admin` (`apps/admin`)

Aplicação administrativa **AdminSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui`.

> Nesta etapa há apenas layouts e componentes. Home, dashboard, usuários e sessão usam dados estáticos em `src/config/site.ts` e `src/data/` — sem banco de dados, API, auth ou RBAC.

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
        ├── __root.tsx        # Documento HTML, head (OG/favicon) e ThemeProvider
        ├── _home.tsx         # Layout pathless das páginas públicas (AppShell01 sem sidebar)
        ├── _home/
        │   └── index.tsx     # Home: Hero01 + SectionFeatures01
        ├── login.tsx         # Placeholder da ação de entrar
        ├── register.tsx      # Placeholder da ação de cadastrar
        └── _admin/
            ├── route.tsx     # Layout pathless: AppShell01 com sidebar, header e menu do usuário
            ├── dashboard.tsx # Indicadores (AdminStatCard)
            └── users.tsx     # Gestão de usuários (UserTable)
```

---

## Rotas

- `/` — home com os mesmos blocos do SiteSys (`Hero01` + `SectionFeatures01`), entrada para o painel e ações de entrar/cadastrar no header.
- `/dashboard` — cards de indicadores com placeholders para valores ausentes.
- `/users` — tabela de usuários com estado vazio e campos ausentes preenchidos por `—`.
- `/login` e `/register` — placeholders das ações de conta exibidas no header da home; serão substituídos quando houver autenticação.

As páginas públicas usam o layout pathless `_home` com `AppShell01` sem sidebar, o mesmo padrão do SiteSys; a home usa `HeaderAuthActions01` no header, com rotas e rótulos em `authActions01Data`. `/login` e `/register` ficam fora desse layout, sem o shell do site.

As rotas do painel usam o layout pathless `_admin` com `AppShell01`: a rota monta os slots `header`/`sidebar` e controla colapso no desktop e drawer no mobile (fechamento por `Esc`, overlay ou navegação). O `UserMenu01` aparece no rodapé da sidebar e como dropdown no header, com as mesmas ações.

## Marca e metadados

`brand01Data` aponta os SVGs de `public/assets/images/logo` para o header da home e para a sidebar do painel. O `BrandLogo01` alterna `logo-dark.svg` no tema claro e `logo-light.svg` no tema escuro; na sidebar colapsada aparece só `icon.svg`. `__root.tsx` usa `/banner.png` em `og:image`/`twitter:image` e registra os favicons, mantendo `robots: noindex, nofollow`.

---

## Desenvolvimento

A partir da raiz do monorepo:

```bash
pnpm --filter admin dev
```

A aplicação sobe por padrão em `http://localhost:3002`.

---

## Scripts Disponíveis

- `pnpm run dev` — inicia o servidor de desenvolvimento (`vp dev`)
- `pnpm run build` — gera o build de cliente e servidor (`vp build`)
- `pnpm run serve` — pré-visualiza o build de produção (`vp preview`)
- `pnpm run check-types` — executa build de rotas/tipos e `tsc --noEmit`

---

## Convenções e Evolução

- Componentes visuais compartilhados ficam em `packages/ui`; dados e páginas específicas deste app ficam em `src/`.
- `src/config/site.ts` é a fonte da verdade dos dados públicos do AdminSys. É incluída no bundle do cliente: nunca inserir secrets, tokens, dados privados ou informações de tenant.
- Todos os componentes recebem dados por props. Quando a API/RBAC existirem, substitua `src/data/` por loaders tRPC e adicione a guarda de sessão no layout `_admin`.
