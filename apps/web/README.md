# `web` (`apps/web`)

Aplicação pública **SiteSys** construída com **TanStack Start**, **TanStack Router**, **React 19** e **Tailwind CSS v4**, consumindo o design system `@stack2027/ui` e os presets `@stack2027/config`.

> Nesta etapa há apenas layouts e componentes. Os conteúdos vêm de dados estáticos em `src/config/site.ts` — sem banco de dados, API ou autenticação.

---

## Estrutura Atual

```text
apps/web/
├── components.json           # Configuração shadcn apontando primitivas para @stack2027/ui
├── tsconfig.json             # Estende @stack2027/config/tsconfig.react.json
├── vite.config.ts            # Porta 3001, Tailwind Vite, TanStack Start e React
├── public/                   # Assets estáticos servidos na raiz
│   ├── banner.png            # OG/Twitter (1200x630)
│   ├── favicon.ico/.svg      # Ícone SiteSys
│   └── assets/images/        # logo light/dark, ícone e screenshots
└── src/
    ├── router.tsx            # Instância do TanStack Router
    ├── routeTree.gen.ts      # Árvore de rotas gerada automaticamente
    ├── styles/
    │   └── globals.css       # Importa @stack2027/ui/globals.css
    ├── config/
    │   └── site.ts           # Config pública + props de header, footer, hero e features
    └── routes/
        ├── __root.tsx        # RootDocument + createSiteHead, ThemeProvider e estados de rota (sem shell)
        ├── _home.tsx         # Layout pathless: AppShell01 + WebHeader01/WebFooter01
        └── _home/
            ├── index.tsx     # Home composta por Hero01 + SectionFeatures01
            ├── about.tsx     # Página placeholder
            ├── contact.tsx   # Página placeholder
            ├── privacy.tsx   # Página placeholder
            └── terms.tsx     # Página placeholder
```

---

## Composição da home

A rota `_home.tsx` monta o shell por **slots**, seguindo o padrão do projeto de referência:

```tsx
<AppShell01
  header={<WebHeader01 {...header01Data} />}
  footer={<WebFooter01 {...footer01Data} />}
>
  <Outlet />
</AppShell01>;
```

O `AppShell01` sem `sidebar` é o shell público compartilhado com o AdminSys. O `WebHeader01` compõe `HeaderBar01` (sticky) + `Navbar01` e monta o menu mobile automaticamente a partir dos mesmos `navLinks` do desktop, agora em um `Sheet` lateral com foco preso, marca no topo e fechamento ao navegar. O SiteSys ainda não exibe ações de conta no rodapé do menu porque não possui rotas de login/cadastro.

A home (`_home/index.tsx`) só compõe blocos — cada um recebe suas próprias props:

```tsx
<Hero01 {...hero01Data} />
<SectionFeatures01 {...sectionFeatures01Data} />
```

Todos os dados ficam em `src/config/site.ts`, incluindo os ícones de marca das tecnologias exibidas nas features.

## Marca e metadados

`brand01Data` aponta os SVGs de `public/assets/images/logo`. O `BrandLogo01` alterna `logo-dark.svg` no tema claro e `logo-light.svg` no tema escuro; o ícone compacto vem de `assets/images/icon/icon.svg`. O root usa `createSiteHead` com `/banner.png` em `og:image` e `twitter:image`, além de registrar os links de favicon; `RootDocument` centraliza `<html>`, `HeadContent` e `Scripts`, e os estados de 404/erro vêm de `RouteNotFound01`/`RouteError01`.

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
- `pnpm run test` — executa testes unitários do workspace (quando existirem; exclui `e2e/`)
- `pnpm run test:e2e` — executa smoke E2E com Playwright/Chromium (`build` + `preview` em `3001`)

---

## Convenções e Evolução

- **Primitivas compartilhadas** ficam em `packages/ui`; **componentes exclusivos do app web** devem ser criados em `src/components/` (usando o alias `@/*`).
- `src/config/site.ts` é a fonte da verdade dos dados públicos do SiteSys. É incluída no bundle do cliente: nunca inserir secrets, tokens, dados privados ou informações de tenant.
- Adicionar uma seção à home = criar um bloco em `packages/ui` e compor na rota (ou trocar as props em `src/config/site.ts`). Páginas sem conteúdo definitivo usam `PagePlaceholder`; 404/erro no root usam `RouteNotFound01`/`RouteError01`.
- **Largura no site público:** os blocos aplicam `Container size="2xl"` por conta própria; o shell sem sidebar não limita a largura. No painel, o shell já entrega `max-w-(--app-wrapper-max-width)` e a página não usa `Container`.
- **Variáveis de ambiente (Varlock):** o plugin do Varlock em [vite.config.ts](./vite.config.ts) será ativado junto com `.env.schema` quando este app passar a consumir configurações de servidor/API.
