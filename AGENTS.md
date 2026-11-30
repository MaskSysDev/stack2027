# AGENTS — stack2027

## Contexto (leia primeiro)

- Monorepo **pnpm**: `apps/web` = SiteSys (`3001`), `apps/admin` = AdminSys (`3002`), `packages/ui` = design system, `packages/config` = presets de TypeScript.
- Base técnica: React 19 + **TanStack Start/Router** (rotas file-based, SSR), Tailwind CSS v4, TypeScript e Vite+ (`vp`). Não assumir Next.js.
- Design system: **shadcn/ui sobre Base UI** (`style: "base-nova"`, `@base-ui/react`); primitivas em `packages/ui/src/components/ui/`.
- Estágio atual: **apenas layouts e componentes props-driven com dados estáticos**. Não adicionar DB, auth, API, tRPC ou RBAC sem pedido explícito.
- `apps-examples/` e `packages-examples/` são referências fora do `pnpm-workspace.yaml`.
- `plan-stack2027.md` descreve a evolução futura; não antecipar fases sem confirmação.
- Idioma: identificadores e código em inglês; comentários, documentação e respostas em português do Brasil, direto ao ponto.

## Regras do projeto

- Componentes recebem dados por **props**. Dados estáticos ficam em `src/config/site.ts` e `src/data/` de cada app.
- `src/config/*` é público (entra no bundle do cliente): nunca incluir secrets, tokens, tenant ou dados de owner.
- `@stack2027/ui`: **sem barrel files**; importar por subpath (`@stack2027/ui/components/...`). `ui/` é exclusivo do shadcn CLI; `controls/`, `layouts/` e `blocks/` seguem o README do pacote.
- Rotas: `_home` para páginas públicas nos dois apps; `_admin` para `dashboard`/`users`; `login` e `register` são placeholders top-level.
- As ações "Entrar"/"Criar conta" ficam apenas no header da home do AdminSys, não no header do dashboard.
- Dado ausente recebe placeholder (ex.: `—`, estado vazio) em vez de valor inventado.
- Marca: `BrandLogo01` usa `logo-dark.svg` no tema claro e `logo-light.svg` no tema escuro. Não renomear os arquivos.
- Tema: shadcn + tweakcn (`cmgthbpp6000504ky8x9j498a`). Não executar `shadcn add` da URL do tema: duplica variáveis.
- `globals.css`: manter `@theme inline` com os nomes repetidos (`--font-sans: var(--font-sans)` etc.) — é o mapeamento das utilidades, não duplicação. `.dark` contém só cores + `color-scheme`.
- Neste projeto, `<img>` com `width`/`height` explícitos é correto (regra `useImageSize`); não usar `<Image>` do Next.js.

## Comandos e validação

- **Canônico:** `pnpm check` (Ultracite + `check-types` em todo o workspace).
- Corrigir: `pnpm fix`. Diagnosticar: `pnpm exec ultracite doctor`.
- Dev: `pnpm dev:web` (3001) e `pnpm dev:admin` (3002). Preview: `pnpm --filter <app> serve`.
- Não editar `src/routeTree.gen.ts` na mão: o plugin do TanStack Router gera o arquivo em `dev`/`build`.
- Primitivas shadcn: `npx shadcn@latest add input dialog -c packages/ui` a partir da raiz.
- Dependências compartilhadas usam `catalog:` de `pnpm-workspace.yaml`, não versões repetidas nos packages.
- `pnpm fix`/`ultracite fix` formata SVGs em `public/`; revise o diff dos assets e adicione `<title>` quando o linter pedir.
- Antes de declarar pronto: `pnpm check` 5/5, smoke das rotas afetadas, conferir tema claro/escuro, skip link, foco e drawer mobile.

## Padrões de código (Ultracite)

- Use `const` por padrão, `let` só quando houver reatribuição; nunca `var`.
- Prefira `unknown` a `any`; use `as const`, narrowing e nomes significativos em vez de magic numbers.
- Funções arrow para callbacks; `for...of` em vez de `.forEach()`; optional chaining e nullish coalescing; template literals e destructuring.
- `async/await` com `await` explícito; trate erros com `try-catch` significativo; não use funções async como executor de Promise.
- Componentes funcionais; hooks no topo; dependências completas; `key` estável em listas; children aninhados, não passados como prop.
- A11y: HTML semântico, headings em ordem, labels em inputs, alt significativo, teclado junto com mouse, ARIA quando necessário.
- Prefira early returns; extraia condições complexas em booleanos nomeados; evite ternários aninhados.
- Segurança: `rel="noopener"` em `target="_blank"`, evitar `dangerouslySetInnerHTML`/`eval`, validar entrada do usuário.
- Performance: imports específicos, regex no topo, sem spread em acumuladores dentro de loops, sem barrel files.
- Testes: asserções dentro de `it()`/`test()`, async/await em vez de callback `done`, sem `.only`/`.skip` commitados.

## Quando o Biome não alcança

Lógica de negócio, naming, arquitetura, edge cases, UX e documentação. Biome resolve o mecanizado; o resto depende de revisão humana/agente.
