# `@stack2027/ui`

Design system compartilhado do `stack2027`, construído com **Tailwind CSS v4** e **shadcn/ui** (`style: "base-nova"` sobre `@base-ui/react`).

> Os tokens vêm do tema tweakcn `cmgthbpp6000504ky8x9j498a`, portados manualmente. Não execute `shadcn add` da URL do tema: isso duplica variáveis. Mantenha `@theme inline` em `globals.css`.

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
    ├── layouts/
    │   ├── brand/            # BrandLogo01 (wordmarks por tema + ícone compacto)
    │   ├── container.tsx     # Largura máxima das seções
    │   ├── icons.tsx         # Ícones de marca do stack
    │   ├── three-slot-layout-01.tsx # Barra de três slots (left/center/right)
    │   ├── header/           # WebHeader01, AppHeader01 e inc/AppBreadcrumb01
    │   ├── navbar/           # Navbar01 + inc/MainNav01, inc/MobileNav01
    │   ├── footer/           # WebFooter01
    │   ├── sidebar/          # AppSidebar01
    │   └── shell/            # AppShell01 (sidebar opcional ou shell público)
    ├── forms/                # Wrappers integrados ao TanStack Form
    ├── data-table/           # Componentes de tabela com TanStack Table
    └── blocks/               # Hero01, SectionFeatures01 e demais blocos
```

---

## Componentes Atuais

- **`ui/button`** ([button.tsx](./src/components/ui/button.tsx)) — `Button` e `buttonVariants`.
- **`providers/theme-provider`** ([theme-provider.tsx](./src/components/providers/theme-provider.tsx)) — `ThemeProvider`, `useTheme` e tipo `Theme` com `ScriptOnce` para evitar flash de tema em SSR.
- **`controls/theme-toggle`** ([theme-toggle.tsx](./src/components/controls/theme-toggle.tsx)) — `ThemeToggle`, botão acessível com suporte a modo compacto (`size="icon"`) ou com rótulo (`showLabel`).
- **`layouts/shell/app-shell-01`** — shell de slots: com `sidebar` monta o `SidebarProvider` e a coluna ao lado; sem `sidebar` vira um shell público com `header`, conteúdo e `footer`. A rota escolhe o que montar em cada slot; é o único shell do monorepo.
- **`layouts/sidebar/app-sidebar-01`** — sidebar do painel com grupos colapsáveis, marca e usuário; recebe `brand`/`navGroups`/`user` e exige `SidebarProvider`. Cada `AppSidebar01NavItem` aceita `icon` tanto no link quanto no sublink.
- **`layouts/user-menu-01`** — menu do usuário compartilhado pelo rodapé da sidebar e pelo header; recebe `user`, `trigger`, `items` e a posição (`align`/`side`). O gatilho fica por conta do contexto.
- **`layouts/header/app-header-01`** — header do painel com gatilho da sidebar, marca compacta no mobile, breadcrumb (`AppBreadcrumb01`) e ações; compõe o `Navbar01` com os slots `left`/`center`/`right`.
- **`layouts/header/inc/app-breadcrumb-01`** — trilha de navegação derivada do pathname e dos grupos da sidebar.
- **`layouts/brand/brand-logo-01`** — marca clicável com wordmarks para tema claro/escuro e ícone compacto; recebe `lightSrc`/`darkSrc`/`iconSrc` por props.
- **`layouts/navbar/navbar-01`** — container de slots `left`/`center`/`right` sobre o `ThreeSlotLayout01`; as laterais ficam ancoradas e o centro ocupa o espaço restante. O tipo `NavbarLink` aceita `icon` em qualquer nível e `items` para um nível de submenu; nos subitens, `description` habilita o painel rico. Com `contained={false}`, dispensa o `Container` central e ocupa a largura do pai (headers full-width).
- **`layouts/three-slot-layout-01`** — barra de três slots sem padding nem largura máxima: laterais com largura de conteúdo e centro flexível. Pode ser usada dentro de `CardHeader` e de outras barras. O `centerAlign` (`start`/`center`/`end`, padrão `center`) alinha o conteúdo central.
- **`layouts/header/web-header-01`** — header sticky que recebe `siteName`/`navLinks`, opcionalmente `brand`, `actions`, `navPosition` (default `start`) e `className`; monta `Navbar01`, `MainNav01` no desktop e `MobileNav01` com os mesmos links no mobile.
- **`layouts/footer/web-footer-01`** — rodapé com ano, links internos e links externos; redes sociais aceitam `icon` e usam o rótulo como texto acessível.
- **`layouts/header/header-auth-actions-01`** — links de entrar/cadastrar no header público, com rótulos e rotas por props.
- **`layouts/container`**, **`layouts/icons`** e **`layouts/skip-link`** — largura compartilhada, SVGs de marca e link para pular ao conteúdo principal.
- **`blocks/hero-01`** e **`blocks/section-features-01`** — blocos da home, com placeholders e ícones de marca.
- **`blocks/page-placeholder`** — página de estado para conteúdo pendente, 404 ou erro; aceita `title`, `description`, `badge`, `icon`, `code` e `actions`.
- **`blocks/admin-stat-card`** e **`blocks/user-table`** — cards de métricas e tabela de usuários com estado vazio e placeholders.
- **`blocks/activity-feed`** e **`blocks/stat-list`** — feed de atividades e lista de indicadores secundários, ambos com estado vazio e placeholder para dados ausentes.

---

## Modos do `AppShell01`

O shell só posiciona os slots; a rota decide quais componentes `-01`, `-02`… entram em cada posição.

Com sidebar (painel):

```tsx
<AppShell01
  header={<AppHeader01 brand={brand} navGroups={navGroups} actions={<ThemeToggle />} />}
  sidebar={<AppSidebar01 brand={brand} navGroups={navGroups} user={user} />}
>
  <Outlet />
</AppShell01>
```

Sem sidebar (rotas públicas do mesmo app):

```tsx
<AppShell01
  footer={<WebFooter01 {...footer01Data} />}
  header={<WebHeader01 {...header01Data} />}
>
  <Outlet />
</AppShell01>
```

`AppHeader01` usa `SidebarTrigger` e, por isso, precisa do `SidebarProvider` criado pelo `AppShell01` com sidebar. Fora desse contexto, use `WebHeader01` ou `AppHeader01` com `showSidebarTrigger={false}`.

---

## Layout de três slots

`ThreeSlotLayout01` posiciona `left`/`center`/`right` de forma independente: as laterais ficam ancoradas e o centro recebe todo o espaço restante. Os três wrappers existem sempre, então um slot vazio não desloca os outros. O `centerAlign` (`start`/`center`/`end`, padrão `center`) decide onde o conteúdo central encosta.

No `Navbar01`, o centro costuma receber `MainNav01`. O `navPosition` do `MainNav01` decide a direção dos links dentro do slot (`start`/`left`, `center` ou `end`/`right`), sem alterar a posição do slot em si. Com `contained={false}`, o `Navbar01` deixa de usar o `Container` central e ocupa a largura do pai — é o modo usado pelo `AppHeader01`.

```tsx
<Navbar01
  left={<BrandLogo01 brand={brand} />}
  center={<MainNav01 links={navLinks} navPosition="end" />}
  right={<ThemeToggle />}
/>
```

### Submenus

`MainNav01` usa o `NavigationMenu` do shadcn/Base UI. Um `NavbarLink` com `items` vira um `NavigationMenuTrigger` com painel no desktop; no mobile, o `MobileNav01` agrupa os mesmos itens em um `Collapsible`. Omita `href` no item que apenas agrupa subitens.

O `icon` é opcional em qualquer nível e segue o padrão `size-4` da sidebar: aparece no link de topo, no trigger e nos subitens, no desktop e no mobile. Nos subitens, `icon` ou `description` fazem o painel virar um card em duas colunas (`NavMenuLink01`); sem esses campos, o submenu continua compacto em lista.

```ts
import {
  House,
  LayoutDashboard,
  PanelsTopLeft,
  Users,
} from "lucide-react";

const navLinks = [
  { href: "/", icon: House, label: "Início" },
  {
    icon: PanelsTopLeft,
    label: "Painel",
    items: [
      {
        description: "Visão geral e métricas",
        href: "/dashboard",
        icon: LayoutDashboard,
        label: "Dashboard",
      },
      {
        description: "Gerenciar contas e permissões",
        href: "/users",
        icon: Users,
        label: "Usuários",
      },
    ],
  },
];
```

O mesmo layout pode ser usado em headers de card sem o `Container` da navbar:

```tsx
<CardHeader>
  <ThreeSlotLayout01
    left={<CardTitle>Usuários</CardTitle>}
    center={<Badge variant="secondary">12 ativos</Badge>}
    right={<Button size="sm">Novo</Button>}
  />
</CardHeader>
```

---

## Estados de página

`PagePlaceholder` cobre três casos com o mesmo visual: conteúdo pendente, 404 e erro. Ele usa o `Empty` do design system e aceita ações como qualquer `ReactNode` — os botões ficam por conta da rota.

```tsx
// Conteúdo pendente
<PagePlaceholder
  description="O formulário de acesso será implementado na fase de autenticação."
  title="Entrar"
/>

// 404 em tela cheia (root)
<PagePlaceholder
  actions={
    <Button render={<Link to="/" />}>Ir para o início</Button>
  }
  className="min-h-svh bg-background"
  code="404"
  description="A página que você tentou acessar não existe ou foi movida."
  title="Página não encontrada"
/>

// Erro de rota, com reset do boundary
<PagePlaceholder
  actions={<Button onClick={reset}>Tentar novamente</Button>}
  badge="Erro inesperado"
  className="min-h-svh bg-background"
  icon={AlertTriangle}
  title="Algo deu errado"
/>
```

- `code` troca o badge por um destaque tipográfico grande e mantém `title` como texto acessível e visível.
- `icon` e `badge` aparecem apenas sem `code`.
- Dentro de um shell, o padrão `flex-1` já ocupa o espaço disponível; para 404/erro no root, use `className="min-h-svh bg-background"`.
- O bloco do `@efferd/not-found-2` não é instalado: a versão local usa `Empty` + `Button` e adapta `asChild` para `render={<Link />}`.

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
