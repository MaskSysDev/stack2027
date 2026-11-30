# `@stack2027/ui`

Design system compartilhado do `stack2027`, construído com **Tailwind CSS v4** e **shadcn/ui** (`style: "base-nova"` sobre `@base-ui/react`).

---

## Estrutura do Pacote

Sem barrel files (`index.ts`), conforme a regra `noBarrelFile` do Ultracite. Cada categoria possui seu próprio subpath export em [package.json](./package.json):

```text
packages/ui/src/
├── styles/
│   └── globals.css           # Tokens CSS, tema claro/escuro e diretivas Tailwind v4
├── lib/
│   └── utils.ts              # Utilitário `cn`
├── hooks/                    # Hooks reutilizáveis de UI
└── components/
    ├── ui/                   # Primitivas puras instaladas via shadcn CLI (Base UI)
    ├── providers/            # Contextos globais de UI (ThemeProvider)
    ├── controls/             # Controles reutilizáveis independentes de layout (ThemeToggle)
    ├── layouts/              # Estruturas de página (navbars, sidebars, footers, shells)
    ├── forms/                # Wrappers integrados ao TanStack Form
    ├── data-table/           # Componentes de tabela com TanStack Table
    └── blocks/               # Blocos compostos compartilhados entre apps
```

---

## Componentes Atuais

- **`ui/button`** ([button.tsx](./src/components/ui/button.tsx)) — `Button` e `buttonVariants`.
- **`providers/theme-provider`** ([theme-provider.tsx](./src/components/providers/theme-provider.tsx)) — `ThemeProvider`, `useTheme` e tipo `Theme` com `ScriptOnce` para evitar flash de tema em SSR.
- **`controls/theme-toggle`** ([theme-toggle.tsx](./src/components/controls/theme-toggle.tsx)) — `ThemeToggle`, botão acessível com suporte a modo compacto (`size="icon"`) ou com rótulo (`showLabel`).
- **`layouts/web-shell`**, **`layouts/site-navbar`**, **`layouts/site-footer`** — shell do site público com header responsivo (menu mobile com `Esc`/troca de rota) e rodapé simples.
- **`layouts/admin-shell`**, **`layouts/admin-header`**, **`layouts/admin-sidebar`** — shell do painel: sidebar colapsável no desktop e drawer no mobile.
- **`blocks/site-home`** — home compartilhada por `web` e `admin`, com placeholders para dados ausentes.
- **`blocks/page-placeholder`** — página simples para seções ainda sem conteúdo.
- **`blocks/admin-stat-card`** e **`blocks/user-table`** — cards de métricas e tabela de usuários com estado vazio e placeholders.

---

## Adicionando Novos Componentes

### Primitivas `shadcn/ui`

Execute a partir da raiz do monorepo para instalar novas primitivas em `src/components/ui/`:

```bash
npx shadcn@latest add input dialog card -c packages/ui
```

### Componentes customizados

- **Controles de app** (tema, idioma, ações globais): coloque em `src/components/controls/`.
- **Estruturas visuais** (navbar, footer, sidebar, shells): coloque em `src/components/layouts/`.
- **Componentes específicos de um único produto**: mantenha dentro do app consumidor (`apps/web/src/components`), não em `@stack2027/ui`.

---

## Como Importar

```tsx
import { ThemeToggle } from "@stack2027/ui/components/controls/theme-toggle";
import { ThemeProvider } from "@stack2027/ui/components/providers/theme-provider";
import { Button } from "@stack2027/ui/components/ui/button";
```

E no CSS principal do app consumidor:

```css
@import "@stack2027/ui/globals.css";
```

---

## Validação

```bash
pnpm --filter @stack2027/ui check-types
```
