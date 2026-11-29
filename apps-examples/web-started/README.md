# `web` (`apps/web`)

Aplicação web starter do `stack2027` construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui` e os presets `@stack2027/config`.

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
    └── routes/
        ├── __root.tsx        # Documento HTML raiz + ThemeProvider
        └── index.tsx         # Página inicial starter com ThemeToggle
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
- **Variáveis de ambiente (Varlock):** o plugin do Varlock em [vite.config.ts](./vite.config.ts) será ativado junto com `.env.schema` quando este app passar a consumir configurações de servidor/API.
