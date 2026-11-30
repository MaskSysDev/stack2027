# `admin` (`apps/admin`)

Aplicação administrativa **AdminSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui`.

> Nesta etapa há apenas layouts e componentes. Home, dashboard, usuários e sessão usam dados estáticos em `src/config/site.ts` e `src/data/` — sem banco de dados, API, auth ou RBAC.

---

## Estrutura Atual

```text
apps/admin/
├── tsconfig.json             # Estende @stack2027/config/tsconfig.react.json
├── vite.config.ts            # Porta 3002, Tailwind Vite, TanStack Start e React
└── src/
    ├── router.tsx            # Instância do TanStack Router
    ├── routeTree.gen.ts      # Árvore de rotas gerada automaticamente
    ├── styles/
    │   └── globals.css       # Importa @stack2027/ui/globals.css
    ├── config/
    │   └── site.ts           # Config pública + props de home, header e sidebar
    ├── data/
    │   ├── dashboard.ts      # Indicadores estáticos do dashboard
    │   ├── session.ts        # Usuário fictício da sidebar
    │   └── users.ts          # Usuários fictícios da tabela
    └── routes/
        ├── __root.tsx        # Documento HTML e ThemeProvider
        ├── index.tsx         # Home pública (WebShell01 + Hero01 + SectionFeatures01)
        └── _admin/
            ├── route.tsx     # Layout pathless: AdminShell01 com slots e estado do menu
            ├── dashboard.tsx # Indicadores (AdminStatCard)
            └── users.tsx     # Gestão de usuários (UserTable)
```

---

## Rotas

- `/` — home com os mesmos blocos do SiteSys (`Hero01` + `SectionFeatures01`) e entrada para o painel.
- `/dashboard` — cards de indicadores com placeholders para valores ausentes.
- `/users` — tabela de usuários com estado vazio e campos ausentes preenchidos por `—`.

As rotas do painel usam o layout pathless `_admin` com `AdminShell01`: a rota monta os slots `header`/`sidebar` e controla colapso no desktop e drawer no mobile (fechamento por `Esc`, overlay ou navegação).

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
