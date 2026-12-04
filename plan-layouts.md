# Plano de Padronização de Layouts — `stack2027`

> Roadmap das próximas etapas de padronização de layouts e componentes do monorepo.
> A rodada anterior (UserMenu01, shell único, WebHeader01 com MobileNav01 e
> AppHeader01 composto com Navbar01) está concluída; este plano parte dessa base.

---

## Contexto

- `apps/web` (SiteSys, `3001`) e `apps/admin` (AdminSys, `3002`) usam TanStack Start/Router, React 19 e Tailwind CSS v4.
- `packages/ui` concentra o design system (shadcn/ui sobre Base UI) e os componentes compartilhados.
- Fase atual: layouts e componentes **props-driven** com dados estáticos. Sem DB, auth, API, tRPC ou RBAC.
- Dados de página ficam em `src/config/site.ts` e `src/data/` de cada app; `src/config/*` é público e não pode conter secrets.
- Auth (`/login` e `/register`) e sua posição em relação ao shell ficam **fora** deste plano.
- `apps-examples/` e `packages-examples/` são referências fora do `pnpm-workspace.yaml`.

## Decisões fechadas

1. **Ações do header:** `Button` com `variant="ghost"` e `size="icon"` (32px).
2. **Navegação:** modelo único `NavItem` com `children`; `NavbarLink` e `AppSidebar01NavItem` viram aliases.
3. **Menu mobile público:** `Sheet` lateral (Base UI), com foco preso, `Esc` e fechamento ao navegar.
4. **Larguras:** chrome/blocos em `Container size="2xl"` (96rem) e conteúdo do painel em `--app-wrapper-max-width` (80rem), documentado como intencional.

---

## Frente 1 — `HeaderBar01` + ações

**Objetivo:** separar o chrome do header do conteúdo dos slots e alinhar os botões de ação.

**Arquivos**

- [ ] Criar `packages/ui/src/components/layouts/header/header-bar-01.tsx`.
- [ ] Refatorar `packages/ui/src/components/layouts/header/app-header-01.tsx`.
- [ ] Refatorar `packages/ui/src/components/layouts/header/web-header-01.tsx`.
- [ ] Ajustar `packages/ui/src/components/controls/theme-toggle.tsx`.
- [ ] Ajustar `apps/admin/src/routes/_admin/route.tsx`.
- [ ] Ajustar `apps/admin/src/routes/_home.tsx`, se necessário.

**API proposta**

```tsx
interface HeaderBar01Props {
  children: ReactNode;
  className?: string;
  /** Fixa no topo com fundo translúcido. Padrão: false. */
  sticky?: boolean;
}
```

- O componente renderiza apenas o `<header>` com `h-(--app-header-height)`,
  `shrink-0`, `items-center` e `border-b border-border/60`.
- Com `sticky`, adiciona `sticky top-0 z-50 bg-background/95 backdrop-blur-sm
  supports-backdrop-filter:bg-background/50`.
- `AppHeader01` e `WebHeader01` passam a usá-lo sem mudar a API pública.
- `WebHeader01` usa `sticky`; `AppHeader01` não.
- Não editar `ui/sidebar.tsx` nem `ui/sheet.tsx` (primitivas vendorizadas).

**Ações**

- `Button` com `variant="ghost"` e `size="icon"` em todas as ações do header.
- `SidebarTrigger` recebe `size="icon"` e `aria-label="Alternar barra lateral"`
  para sobrescrever o sr-only “Toggle Sidebar” do vendor.
- `ThemeToggle` passa a ter `label="Alternar tema"` por padrão.
- O gatilho do `UserMenu01` no header mantém `size="icon"`/`variant="ghost"`.

**Aceite:** header do painel e header público com o mesmo chrome; ações
visualmente alinhadas; nenhuma regressão de breadcrumb, marca compacta ou slots.

---

## Frente 2 — Contrato do shell + `PageHeader01`

**Objetivo:** documentar quem controla largura/padding e eliminar o header de
página repetido no painel.

**Arquivos**

- [ ] Criar `packages/ui/src/components/blocks/page-header-01.tsx`.
- [ ] Usar em `apps/admin/src/routes/_admin/dashboard.tsx`.
- [ ] Usar em `apps/admin/src/routes/_admin/users.tsx`.
- [ ] Documentar o contrato em `packages/ui/README.md`.

**API proposta**

```tsx
interface PageHeader01Props {
  actions?: ReactNode;
  className?: string;
  description?: string;
  title: string;
}
```

Renderiza `<header>` com `h1` (`font-semibold text-2xl`), descrição opcional e
ações à direita a partir de `sm`.

**Contrato do shell**

| Modo | Largura/padding | Página |
| --- | --- | --- |
| Com sidebar (painel) | shell entrega `max-w-(--app-wrapper-max-width)` + `p-4 sm:p-6` | usa `<section className="space-y-6">` + `PageHeader01`, sem `Container` |
| Sem sidebar (público) | children full-bleed | blocos aplicam `Container size="2xl"`; fundos de seção ficam fora do container |

- `AppShell01` continua sendo o único shell; sem sidebar, não aplica largura máxima.
- Não adicionar animação no modo público: hoje só o modo com sidebar anima o conteúdo.
- O `MobileNav01` deixa de ter `max-w-screen-2xl` hardcoded quando virar `Sheet` na frente 4.

**Aceite:** dashboard e users sem markup duplicado de header; contrato do shell
escrito e seguido pelos dois apps.

---

## Frente 3 — Estados de rota + head

**Objetivo:** compartilhar 404/erro e eliminar a duplicação de metadata nos roots.

**Arquivos**

- [ ] Criar `packages/ui/src/components/blocks/route-state-01.tsx` exportando
  `RouteNotFound01` e `RouteError01`.
- [ ] Criar `packages/ui/src/lib/create-site-head.ts`.
- [ ] Criar `packages/ui/src/components/layouts/root-document.tsx`.
- [ ] Atualizar `apps/admin/src/routes/__root.tsx`.
- [ ] Atualizar `apps/web/src/routes/__root.tsx`.

**API proposta**

- `RouteNotFound01`: `title?`, `description?`, `actions?: ReactNode`, `className?`.
- `RouteError01`: `error?: unknown`, `onReset?: () => void`, `title?`,
  `description?`, `actions?: ReactNode`, `className?`; exibe `error.message` em `DEV`.
- Ambos usam `PagePlaceholder` com `min-h-svh bg-background`.
- `createSiteHead(metadata, { appCss, image? })` devolve `{ meta, links }` com
  OG/Twitter/favicons.
- `RootDocument({ children, language })` renderiza `<html>`, `HeadContent` e `Scripts`.

**Aceite:** root do `web` ganha `errorComponent`/`notFoundComponent`; o 404 do
admin mantém a ação secundária para o dashboard; head/documento sem duplicação.

---

## Frente 4 — Modelo de navegação + overlay mobile

**Objetivo:** uma única árvore de navegação e um único padrão de drawer mobile.

**Arquivos**

- [ ] Criar `packages/ui/src/lib/nav.ts` com `NavItem`.
- [ ] Atualizar `packages/ui/src/components/layouts/navbar/navbar-01.tsx`.
- [ ] Atualizar `packages/ui/src/components/layouts/navbar/inc/main-nav-01.tsx`.
- [ ] Atualizar `packages/ui/src/components/layouts/navbar/inc/mobile-nav-01.tsx`.
- [ ] Atualizar `packages/ui/src/components/layouts/sidebar/app-sidebar-01.tsx`.
- [ ] Atualizar `apps/admin/src/config/site.ts` (`items` → `children`).
- [ ] Atualizar READMEs afetados.

**API proposta**

```ts
export interface NavItem {
  label: string;
  href?: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  description?: string;
  children?: readonly NavItem[];
  defaultOpen?: boolean;
}
```

- `NavbarLink` e `AppSidebar01NavItem` viram aliases de `NavItem`.
- `items` vira `children` na navbar, no menu mobile e no config do admin.
- `AppSidebar01NavGroup.items` permanece (é a lista de grupos, não a árvore do item).
- `NavMenuLink01` não muda (usa apenas `label`/`description`/`icon`).

**Overlay mobile**

- Trocar o painel absoluto do `MobileNav01` por `Sheet` lateral (`side="right"`).
- `SheetTitle`/`SheetDescription` sr-only em pt-BR.
- `showCloseButton={false}` e botão de fechar próprio com “Fechar menu”.
- Fechar ao navegar via `useEffect` no pathname.
- Remover listener manual de `Esc`, `MOBILE_MENU_ID` fixo e `max-w-screen-2xl`.
- Foco preso, `Esc` e scroll lock vindos do Base UI.
- `MobileNavBranch`/`MobileNavItem` continuam, com `children` e `isHrefActive`.

**Aceite:** um único modelo de árvore; menu mobile com o mesmo comportamento do
drawer da sidebar; navegação por teclado e fechamento ao trocar de rota.

---

## Frente 5 — Defaults, tokens e receita

**Objetivo:** remover defaults específicos de app e deixar o workflow escrito.

**Arquivos**

- [ ] `packages/ui/src/components/controls/theme-toggle.tsx` — `label` padrão “Alternar tema”.
- [ ] `packages/ui/src/components/layouts/footer/web-footer-01.tsx` — `siteName` obrigatório.
- [ ] `packages/ui/src/components/layouts/brand/brand-logo-01.tsx` — `to?: LinkProps["to"]` com default `"/"`.
- [ ] `packages/ui/README.md` — nova seção “Novo layout ou página”.
- [ ] `apps/web/README.md` e `apps/admin/README.md` — atualizar composição e convenções.

**Receita para novos layouts/páginas**

1. Dados em `src/config/site.ts` com `satisfies`.
2. Escolher `_admin` (painel) ou `_home` (público); nunca criar um shell novo.
3. Header: `HeaderBar01` + `Navbar01`; não reimplementar `<header>`.
4. Painel: `section.space-y-6` + `PageHeader01`, sem `Container`.
5. Público: blocos com `Container size="2xl"`; fundo full-bleed fora do container.
6. Ações do header: `Button ghost/icon`, rótulos pt-BR e ícones `aria-hidden`.
7. Navegação: `NavItem`, `isHrefActive` e `MobileNav01`.
8. Estados: `RouteNotFound01`/`RouteError01`; head com `createSiteHead`.
9. Validar com `pnpm check`, smoke SSR, tema claro/escuro, foco e drawer.

**Aceite:** nenhum default de componente compartilhado aponta para um app
específico; README permite compor um layout novo sem consultar o código.

---

## Ordem de execução

1. `HeaderBar01` + ações.
2. Contrato do shell + `PageHeader01` + adoção no dashboard/users.
3. Estados de rota + head/documento.
4. `NavItem`/`children` + `MobileNav01` em `Sheet`.
5. Defaults + READMEs/receita.

Cada etapa fecha com `pnpm check` e smoke SSR das rotas afetadas.

## Validação final

- `pnpm check` 5/5.
- Smoke SSR: web `/`, `/about`, `/login`; admin `/`, `/dashboard`, `/users`; rota 404.
- Tema claro/escuro, skip link, foco, `Esc`, menu mobile/drawer.
- `git diff` revisado; sem commit sem pedido explícito.
- Chromium local pode falhar por `libnspr4.so`; nesse caso, validar por SSR,
  build e inspeção de classes.

## Estratégia de commits

1. `feat(ui): extrair HeaderBar01 e padronizar ações do header`
2. `feat(ui): adicionar PageHeader01 e documentar contrato do shell`
3. `feat(ui): compartilhar estados de rota e head`
4. `refactor(ui): unificar modelo de navegação e usar Sheet no menu mobile`
5. `chore(ui): ajustar defaults e receita de composição`

Mudanças de README que misturam assuntos devem ser separadas com `git add -p`
antes do commit final.
