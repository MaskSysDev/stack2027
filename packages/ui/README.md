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
│   ├── create-site-head.ts   # Meta/links do `<head>` a partir dos metadados
│   ├── nav.ts                # `NavItem` compartilhado por navbar, mobile e sidebar
│   ├── user-initials.ts      # Iniciais para o fallback do avatar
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
    │   ├── header/           # HeaderBar01, WebHeader01, AppHeader01 e inc/AppBreadcrumb01
    │   ├── navbar/           # Navbar01 + inc/MainNav01, inc/MobileNav01
    │   ├── footer/           # WebFooter01
    │   ├── sidebar/          # AppSidebar01
    │   ├── root-document.tsx # `<html>`, HeadContent e Scripts compartilhados
    │   └── shell/            # AppShell01 (sidebar opcional ou shell público)
    ├── forms/                # AuthForm01, FormField01 e composições de formulário reutilizáveis
    ├── data-table/           # Componentes de tabela com TanStack Table
    └── blocks/               # Hero01, SectionFeatures01, PageHeader01 e estados de rota
```

---

## Componentes Atuais

- **`ui/button`** ([button.tsx](./src/components/ui/button.tsx)) — `Button` e `buttonVariants`.
- **`providers/theme-provider`** ([theme-provider.tsx](./src/components/providers/theme-provider.tsx)) — `ThemeProvider`, `useTheme` e tipo `Theme` com `ScriptOnce` para evitar flash de tema em SSR.
- **`controls/theme-toggle`** ([theme-toggle.tsx](./src/components/controls/theme-toggle.tsx)) — `ThemeToggle`, botão acessível com suporte a modo compacto (`size="icon"`) ou com rótulo (`showLabel`). O rótulo padrão é “Alternar tema”; a receita de ação de header usa `variant="ghost"` e `size="icon"`.
- **`layouts/shell/app-shell-01`** — shell de slots: com `sidebar` monta o `SidebarProvider` e a coluna ao lado; sem `sidebar` vira um shell público com `header`, conteúdo e `footer`. A rota escolhe o que montar em cada slot; é o único shell do monorepo.
- **`layouts/sidebar/app-sidebar-01`** — sidebar do painel com grupos colapsáveis, marca e usuário; recebe `brand`/`navGroups`/`user`/`userMenuItems` e exige `SidebarProvider`. Cada `AppSidebar01NavItem` aceita `icon` tanto no link quanto no sublink.
- **`layouts/user-menu-01`** — menu do usuário compartilhado pelo rodapé da sidebar e pelo header; recebe `user`, `trigger`, `items` e a posição (`align`/`side`). Cada item pode receber `onSelect` para executar sua ação; o gatilho fica por conta do contexto.
- **`layouts/header/header-bar-01`** — chrome compartilhado dos headers: altura `h-(--app-header-height)`, borda inferior e `sticky` opcional com fundo translúcido. Recebe `children`, `className` e `sticky`.
- **`layouts/header/app-header-01`** — header do painel com gatilho da sidebar, marca compacta no mobile, breadcrumb (`AppBreadcrumb01`) e ações; compõe o `HeaderBar01` e o `Navbar01` com os slots `left`/`center`/`right`.
- **`layouts/header/inc/app-breadcrumb-01`** — trilha de navegação derivada do pathname e dos grupos da sidebar.
- **`layouts/brand/brand-logo-01`** — marca clicável com wordmarks para tema claro/escuro e ícone compacto; recebe `lightSrc`/`darkSrc`/`iconSrc` por props.
- **`layouts/navbar/navbar-01`** — container de slots `left`/`center`/`right` sobre o `ThreeSlotLayout01`; as laterais ficam ancoradas e o centro ocupa o espaço restante. O tipo `NavbarLink` (alias de `NavItem`) aceita `icon` em qualquer nível e `children` para um nível de submenu; nos subitens, `description` habilita o painel rico. Com `contained={false}`, dispensa o `Container` central e ocupa a largura do pai (headers full-width).
- **`layouts/three-slot-layout-01`** — barra de três slots sem padding nem largura máxima: laterais com largura de conteúdo e centro flexível. Pode ser usada dentro de `CardHeader` e de outras barras. O `centerAlign` (`start`/`center`/`end`, padrão `center`) alinha o conteúdo central.
- **`layouts/header/web-header-01`** — header sticky que recebe `siteName`/`navLinks`, opcionalmente `brand`, `actions`, `mobileFooter`, `navPosition` (default `start`) e `className`; monta `HeaderBar01` com `sticky`, `Navbar01`, `MainNav01` no desktop e `MobileNav01` (em `Sheet`) com os mesmos links no mobile. O `mobileFooter` vira o rodapé do menu mobile; a marca é repassada automaticamente.
- **`layouts/navbar/inc/mobile-nav-01`** — menu mobile em `Sheet` com a anatomia da sidebar: `BrandLogo01` (ou `siteName`) e fechar no topo, navegação rolável e rodapé opcional via `footer`. Fecha ao navegar, ao clicar na marca ou no rodapé.
- **`layouts/footer/web-footer-01`** — rodapé com ano, links internos e links externos; redes sociais aceitam `icon` e usam o rótulo como texto acessível.
- **`layouts/header/header-auth-actions-01`** — links de entrar/cadastrar no header público, com rótulos e rotas por props. `showLabels` mantém o rótulo do cadastro visível em qualquer largura (usado no rodapé do menu mobile).
- **`layouts/root-document`** — documento HTML compartilhado (`<html>`, `HeadContent` e `Scripts`); recebe `language` e `children`.
- **`lib/create-site-head`** — `createSiteHead(metadata, { appCss, image? })` devolve `meta`/`links` com Open Graph, Twitter e favicons.
- **`layouts/container`**, **`layouts/icons`** e **`layouts/skip-link`** — largura compartilhada, SVGs de marca e link para pular ao conteúdo principal.
- **`forms/auth-form-01`** — composição compartilhada para formulários de autenticação: card, feedback de envio, botão pendente e rodapé por props.
- **`forms/form-field-01`** — campo de texto acessível com label e feedback de validação, usando `Field`/`Input` do design system.
- **`forms/password-field-01`** — campo de senha com alternância acessível entre texto mascarado e visível; usa `autocomplete` recebido por props.
- **`forms/select-field-01`** — campo select reutilizável com label, opções e estado de validação.
- **`data-table/data-table`**, **`data-table/data-table-column-header`**, **`data-table/data-table-pagination`** e **`data-table/data-table-toolbar`** — composição reutilizável sobre TanStack Table e a primitiva `ui/table`; aceita estado de carregamento/erro/vazio, cabeçalhos ordenáveis, toolbar de busca e paginação manual controlada pela rota.
- **`blocks/hero-01`** e **`blocks/section-features-01`** — blocos da home, com placeholders e ícones de marca.
- **`blocks/page-header-01`** — cabeçalho padrão de página do painel com `title`, `description` e `actions`; substitui o markup repetido de `<section><header><h1>`.
- **`blocks/route-state-01`** — `RouteNotFound01` e `RouteError01`: estados compartilhados de 404 e erro, com ações, reset e detalhes técnicos opcionais.
- **`blocks/page-placeholder`** — página de estado para conteúdo pendente, 404 ou erro; aceita `title`, `description`, `badge`, `icon`, `code` e `actions`.
- **`blocks/admin-stat-card`** e **`blocks/user-table`** — cards de métricas e tabela de usuários com estado vazio e placeholders.
- **`blocks/activity-feed`** e **`blocks/stat-list`** — feed de atividades e lista de indicadores secundários, ambos com estado vazio e placeholder para dados ausentes.

---

## Modos do `AppShell01`

O shell só posiciona os slots; a rota decide quais componentes `-01`, `-02`… entram em cada posição.

Com sidebar (painel):

```tsx
<AppShell01
  header={
    <AppHeader01
      brand={brand}
      navGroups={navGroups}
      actions={<ThemeToggle />}
    />
  }
  sidebar={<AppSidebar01 brand={brand} navGroups={navGroups} user={user} />}
>
  <Outlet />
</AppShell01>;
```

Sem sidebar (rotas públicas do mesmo app):

```tsx
<AppShell01
  footer={<WebFooter01 {...footer01Data} />}
  header={<WebHeader01 {...header01Data} />}
>
  <Outlet />
</AppShell01>;
```

`AppHeader01` usa `SidebarTrigger` e, por isso, precisa do `SidebarProvider` criado pelo `AppShell01` com sidebar. Fora desse contexto, use `WebHeader01` ou `AppHeader01` com `showSidebarTrigger={false}`.

### Contrato de largura e padding

| Modo                  | Largura/padding                                                          | Página                                                                                    |
| --------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Com sidebar (painel)  | o shell entrega `max-w-(--app-wrapper-max-width)` (80rem) e `p-4 sm:p-6` | usa `<section className="space-y-6">` + `PageHeader01`, sem `Container`                   |
| Sem sidebar (público) | children full-bleed; o shell não aplica largura máxima                   | cada bloco aplica `Container size="2xl"` (96rem); fundos de seção ficam fora do container |

As duas larguras são intencionais: o chrome/blocos públicos respiram em 96rem, enquanto o conteúdo do painel fica mais estreito para leitura e tabelas. Não unifique sem revisar o visual das duas aplicações.

---

## Layout de três slots

`ThreeSlotLayout01` posiciona `left`/`center`/`right` de forma independente: as laterais ficam ancoradas e o centro recebe todo o espaço restante. Os três wrappers existem sempre, então um slot vazio não desloca os outros. O `centerAlign` (`start`/`center`/`end`, padrão `center`) decide onde o conteúdo central encosta.

No `Navbar01`, o centro costuma receber `MainNav01`. O `navPosition` do `MainNav01` decide a direção dos links dentro do slot (`start`/`left`, `center` ou `end`/`right`), sem alterar a posição do slot em si. Com `contained={false}`, o `Navbar01` deixa de usar o `Container` central e ocupa a largura do pai — é o modo usado pelo `AppHeader01`.

```tsx
<Navbar01
  left={<BrandLogo01 brand={brand} />}
  center={<MainNav01 links={navLinks} navPosition="end" />}
  right={<ThemeToggle />}
/>;
```

### Submenus

`MainNav01` usa o `NavigationMenu` do shadcn/Base UI. Um `NavbarLink` (alias de `NavItem`) com `children` vira um `NavigationMenuTrigger` com painel no desktop; no mobile, o `MobileNav01` agrupa os mesmos itens em um `Collapsible`. Omita `href` no item que apenas agrupa subitens.

O `icon` é opcional em qualquer nível e segue o padrão `size-4` da sidebar: aparece no link de topo, no trigger e nos subitens, no desktop e no mobile. Nos subitens, `icon` ou `description` fazem o painel virar um card em duas colunas (`NavMenuLink01`); sem esses campos, o submenu continua compacto em lista.

```ts
import { House, LayoutDashboard, PanelsTopLeft, Users } from "lucide-react";

const navLinks = [
  { href: "/", icon: House, label: "Início" },
  {
    icon: PanelsTopLeft,
    label: "Painel",
    children: [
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
</CardHeader>;
```

---

## Estados de página

Para 404 e erro de rota, use os wrappers compartilhados `RouteNotFound01`/`RouteError01` em vez de repetir o `PagePlaceholder` no root:

```tsx
notFoundComponent: () => <RouteNotFound01 />,
errorComponent: ({ error, reset }) => (
  <RouteError01
    error={error}
    onReset={reset}
    showErrorDetails={import.meta.env.DEV}
  />
),
```

`RouteNotFound01` já inclui a ação “Ir para o início”; `actions` adiciona ações secundárias (ex.: dashboard no AdminSys). `RouteError01` monta “Tentar novamente” quando recebe `onReset` e só exibe `error.message` com `showErrorDetails`.

`PagePlaceholder` continua sendo a base para conteúdo pendente e casos específicos. Ele usa o `Empty` do design system e aceita ações como qualquer `ReactNode` — os botões ficam por conta da rota.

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

## Novo layout ou página

Receita para manter o padrão entre `apps/web` e `apps/admin`:

1. **Dados primeiro:** coloque textos, links e metadados em `src/config/site.ts` (ou `src/data/`) com `as const satisfies`. `src/config/*` é público: nunca inclua secrets.
2. **Escolha o layout:** use o pathless `_admin` para o painel (com sidebar) ou `_home` para páginas públicas. Não crie outro shell: `AppShell01` é o único.
3. **Header:** componha `HeaderBar01` + `Navbar01`. `AppHeader01` já cobre o painel e `WebHeader01` o site público; evite reimplementar `<header>`.
4. **Painel:** o shell já aplica largura e padding. Na página, use `<section className="space-y-6">` + `PageHeader01` e **não** adicione `Container`.
5. **Público:** cada bloco aplica `Container size="2xl"`; fundos de seção ficam full-bleed, fora do container.
6. **Ações do header:** `Button` com `variant="ghost"` e `size="icon"` (32px), rótulos em pt-BR e ícones `aria-hidden`.
7. **Navegação:** use `NavItem` (`children` para submenus), `isHrefActive` para o estado ativo e `MobileNav01` para o menu mobile em `Sheet` (marca no topo e `footer` opcional para ações de conta).
8. **Estados:** use `RouteNotFound01`/`RouteError01` no root e `createSiteHead` para o `<head>`; o documento fica com `RootDocument`.
9. **Valide:** `pnpm check`, smoke SSR das rotas tocadas, tema claro/escuro, skip link, foco e drawer/menu mobile.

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
