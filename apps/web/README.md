# `web` (`apps/web`)

Aplicação pública **SiteSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui` e os presets `@stack2027/config`.

> Nesta etapa há apenas layouts e componentes. Os conteúdos vêm de dados estáticos em `src/data/` — sem banco de dados, API ou autenticação.

---

## Estrutura Atual

```text
apps/web/
├── components.json           # Configuração shadcn apontando primitivas para @stack2027/ui
├── tsconfig.json             # Estende @stack2027/config/tsconfig.react.json
├── vite.config.ts            # Porta 3001, Tailwind Vite, TanStack Start e React
└── src/
    ├── router.tsx            # Instância do TanStack Router
    ├── routeTree.gen.ts      # Árvore de rotas gerada automaticamente
    ├── styles/
    │   └── globals.css       # Importa @stack2027/ui/globals.css
    ├── config/
    │   └── site.ts           # Config pública: siteName, metadados, locale e links
    ├── data/
    │   └── site.ts           # Conteúdo estático da home (props do SiteHome)
    └── routes/
        ├── __root.tsx        # Documento HTML, ThemeProvider e WebShell
        ├── index.tsx         # Home (SiteHome)
        ├── about.tsx         # Página placeholder
        ├── contact.tsx       # Página placeholder
        ├── privacy.tsx       # Página placeholder
        └── terms.tsx         # Página placeholder
```

---

## Desenvolvimento

A partir da raiz do monorepo:

```bash
pnpm run dev:web
```

Ou diretamente dentro de `apps/web`:

```bash
pnpm run dev
```

A aplicação sobe por padrão em `http://localhost:3001`.

---

## Scripts Disponíveis

- `pnpm run dev` — inicia o servidor de desenvolvimento (`vp dev`)
- `pnpm run build` — gera o build de cliente e servidor (`vp build`)
- `pnpm run serve` — pré-visualiza o build de produção (`vp preview`)
- `pnpm run check-types` — executa build de rotas/tipos e `tsc --noEmit`

---

## Convenções e Evolução

- **Primitivas compartilhadas** ficam em `packages/ui`; **componentes exclusivos do app web** devem ser criados em `src/components/` (usando o alias `@/*`).
- `src/config/site.ts` é a fonte da verdade dos dados públicos do SiteSys. É incluída no bundle do cliente: nunca inserir secrets, tokens, dados privados ou informações de tenant.
- A home usa o bloco compartilhado `SiteHome`; páginas sem conteúdo definitivo usam `PagePlaceholder`.
- Dados estáticos ficam em `src/data/` e são passados por props —ao integrar uma API, basta trocar a origem dos dados.
- **Variáveis de ambiente (Varlock):** o plugin do Varlock em [vite.config.ts](./vite.config.ts) será ativado junto com `.env.schema` quando este app passar a consumir configurações de servidor/API.
