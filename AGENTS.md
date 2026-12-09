# AGENTS — stack2027

## Contexto (leia primeiro)

- Monorepo **pnpm**: `apps/web` = SiteSys (`3001`), `apps/admin` = AdminSys (`3002`), `packages/ui` = design system, `packages/config` = presets de TypeScript.
- Base técnica: React 19 + **TanStack Start/Router** (rotas file-based, SSR), Tailwind CSS v4, TypeScript e Vite+ (`vp`). Não assumir Next.js.
- Design system: **shadcn/ui sobre Base UI** (`style: "base-nova"`, `@base-ui/react`); primitivas em `packages/ui/src/components/ui/`.
- Estágio atual: **apenas layouts e componentes props-driven com dados estáticos**. Não adicionar DB, auth, API, tRPC ou RBAC sem pedido explícito.
- `apps-examples/` e `packages-examples/` são referências fora do `pnpm-workspace.yaml`.
- `plans/` descreve a evolução futura (começando pelo bootstrap em `plans/000-bootstrap-environment.md`); não antecipar fases sem confirmação.
- Idioma: identificadores e código em inglês; comentários, documentação e respostas em português do Brasil, direto ao ponto.

## Stack padrão (TanStack)

- **TanStack define a stack**: todas as apps são TanStack Start (SSR, rotas file-based). Biblioteca equivalente só com pedido explícito.
- Mapa: rotas/SSR → Start + Router; dados de servidor/cache → `@tanstack/react-query` (+ `react-router-ssr-query`); formulários → `@tanstack/react-form` + `zod`; tabelas → `@tanstack/react-table`; server/API → server functions (`createServerFn`); estado global → router/query/store do TanStack; virtualização → `@tanstack/react-virtual`.
- Fora do padrão (bloqueado por `noRestrictedImports` no `biome.json`): `next/*`, `react-router-dom`, `swr`, `react-hook-form`, `formik`, `@apollo/client`. Também não usar Redux, Zustand, Jotai, AG Grid ou MUI DataGrid sem pedido.
- Dependência nova entra por `catalog:` no `pnpm-workspace.yaml`; se for compartilhada, mora em `packages/ui` ou `packages/config`, nunca duplicada nos apps.
- Docs: context7 `/tanstack/start`, `/tanstack/router`, `/tanstack/query`, `/tanstack/table`, `/tanstack/form`. Skills oficiais vendorizadas: `@react-start`, `@react-router`, `@start-core`, `@router-core`, `@start-server-core`.
- O dispatcher `@tanstack-stack` resume este mapa e é a primeira parada em tarefa de rota, dados, tabela ou formulário.

## Regras do projeto

- Componentes recebem dados por **props**. Dados estáticos ficam em `src/config/site.ts` e `src/data/` de cada app.
- `src/config/*` é público (entra no bundle do cliente): nunca incluir secrets, tokens, tenant ou dados de owner.
- `@stack2027/ui`: **sem barrel files**; importar por subpath (`@stack2027/ui/components/...`). `ui/` é exclusivo do shadcn CLI; `controls/`, `layouts/` e `blocks/` seguem o README do pacote.
- Banco: novos nomes físicos de tabela usam inglês, `snake_case` e plural (por exemplo, `users` e `tasks`); arquivos dedicados ao schema de uma tabela também usam o nome plural (`tasks.ts`). Para Better Auth, preserve as chaves de modelo canônicas singulares (`user`, `session`, `account`, `verification`) no schema do adapter, mesmo quando as tabelas físicas forem plurais.
- Contratos: operações e DTOs de um registro ficam no singular (`createUserSchema`, `UserDto`); filtros, escopos e campos de ordenação de coleções usam plural (`usersFilterSchema`, `USERS_SORT_FIELDS`, `tasksFilterSchema`). Módulos que agrupam contratos de coleções usam nomes plurais (`users.ts`, `tasks.ts`) e subpaths correspondentes.
- Rotas: `_home` para páginas públicas nos dois apps; `_admin` para `dashboard`/`users`; `login` e `register` são placeholders top-level.
- As ações "Entrar"/"Criar conta" ficam apenas no header da home do AdminSys, não no header do dashboard.
- Dado ausente recebe placeholder (ex.: `—`, estado vazio) em vez de valor inventado.
- Marca: `BrandLogo01` usa `logo-dark.svg` no tema claro e `logo-light.svg` no tema escuro. Não renomear os arquivos.
- Tema: shadcn + tweakcn (`cmgthbpp6000504ky8x9j498a`). Não executar `shadcn add` da URL do tema: duplica variáveis.
- `globals.css`: manter `@theme inline` com os nomes repetidos (`--font-sans: var(--font-sans)` etc.) — é o mapeamento das utilidades, não duplicação. `.dark` contém só cores + `color-scheme`.
- Neste projeto, `<img>` com `width`/`height` explícitos é correto (regra `useImageSize`); não usar `<Image>` do Next.js.

## Documentação, tipos e comentários

- **TypeScript é a fonte da verdade dos tipos.** Contratos, unions, enums, status, DTOs e assinaturas vivem no código (idealmente em `@stack2027/contracts`, com `zod` + `z.infer`). READMEs e planos documentam comportamento e **referenciam** o símbolo/arquivo; não copiam a definição.
- **Não duplicar listas fechadas em Markdown** (`Role`, `TaskStatus`, `TASK_PRIORITIES` etc.): a fonte é o `as const`/`z.enum` e o tipo derivado. Se a doc precisar exibir a lista, aponte para o contrato ou gere a partir dele. Planos podem declarar o contrato **antes** de o código existir; depois, passam a referenciar o símbolo em vez de manter cópia.
- **JSDoc em APIs públicas e decisões:** explique o porquê, invariantes e efeitos colaterais (ex.: "`ownerId` é sempre `ctx.actor.id`; valor do cliente é ignorado"). Não repita o tipo em prosa nem comente o óbvio.
- **Comentários instrutivos e explicativos em português do Brasil**, com identificadores e código em inglês. Comente o que o tipo não expressa: regra de negócio, edge case, motivo da escolha.
- **READMEs sempre atualizados:** mudou comando, rota, variável de ambiente, pacote, estágio ou estrutura? Atualize o `README.md` da raiz e o do workspace afetado na mesma entrega. README desatualizado reprova a tarefa.
- **Documentação executável:** comandos em README/planos devem ser copiáveis e refletir o `package.json` real; exemplos de código precisam compilar com os tipos exportados.

## Skills (`.agents/skills/`)

- **Precedência:** este `AGENTS.md`, o código existente e `packages/ui` vencem qualquer skill. Skill é referência, não autoridade: se ela pedir algo que contraria uma regra daqui (ex.: trocar o Dialog de `@stack2027/ui` por `<dialog>` nativo, usar API de Next.js), siga o `AGENTS.md` e diga o que descartou.
- **Custo:** a lista de skills (id + descrição) entra em todo step e o corpo carregado fica na sessão até a compactação. Não invoque skill para copy, rename, ajuste de classe trivial, docs, backend ou infra.
- **`tanstack-stack`:** anunciada; primeira parada em tarefas de rota, query, tabela e formulário.
- **`react-start`, `react-router`, `start-core`, `router-core`, `start-server-core`:** ocultas (vendorizadas do pacote instalado); carregue por `@react-start`, `@react-router`, `@start-core`, `@router-core`, `@start-server-core` quando a tarefa for do tema. As sub-skills dentro delas (ex.: `start-core/server-functions/`) são arquivos, não IDs: leia o caminho.
- **`modern-web-guidance`:** não é anunciada (`opencode/autoinvoke: false`); carregue por `@modern-web-guidance` só para plataforma web que o design system não cobre (form nativo, a11y, CSS/JS de browser). É um CLI (`npx modern-web-guidance@latest search/retrieve`) e exige rede. Nunca substitua primitivas de `packages/ui`.
- **`shadcn`:** instalação só com `-c packages/ui`, um componente por vez; nunca `shadcn add` da URL do tema.
- **`vercel-react-best-practices`:** não é anunciada; quando carregada, ignore regras `next/*`, RSC e `next/image` (o app é TanStack Start). `vercel-composition-patterns` é genérica e pode ser usada.
- **`better-auth-*` / `email-and-password-*`:** dormentes até a fase de auth existir.
- **Browser support:** Baseline amplamente disponível; fallback só quando o guia exigir e sem dependência extra.
- O frontmatter das skills é vendorizado: `npx <pkg> install`/update pode sobrescrever o `opencode/autoinvoke: false` — reaplique depois de atualizar (`skills-lock.json`).
- **Skills do TanStack são cópia manual** (o `skills-lock.json` não as rastreia) porque a descoberta ignora `node_modules`. Para atualizar, copie de novo do pacote instalado e reaplique `opencode/autoinvoke: false`:
  `cp -RL apps/admin/node_modules/@tanstack/react-start/skills/react-start .agents/skills/`
  `cp -RL apps/admin/node_modules/@tanstack/react-router/skills/react-router .agents/skills/`
  e o mesmo para `start-core` (`start-client-core`), `router-core` (`router-core`) e `start-server-core`, ajustando `library_version` no frontmatter.

## Comandos e validação

- **Canônico:** `pnpm check` (Ultracite + `check-types` em todo o workspace).
- Corrigir: `pnpm fix`. Diagnosticar: `pnpm exec ultracite doctor`.
- Dev: `pnpm dev:web` (3001) e `pnpm dev:admin` (3002). Preview: `pnpm --filter <app> serve`.
- Não editar `src/routeTree.gen.ts` na mão: o plugin do TanStack Router gera o arquivo em `dev`/`build`.
- Primitivas shadcn: `npx shadcn@latest add input dialog -c packages/ui` a partir da raiz.
- Dependências compartilhadas usam `catalog:` de `pnpm-workspace.yaml`, não versões repetidas nos packages.
- `pnpm fix`/`ultracite fix` formata SVGs em `public/`; revise o diff dos assets e adicione `<title>` quando o linter pedir.
- Antes de declarar pronto: `pnpm check` 5/5, smoke das rotas afetadas, conferir tema claro/escuro, skip link, foco e drawer mobile, e READMEs da raiz/workspace tocados revisados. Depois, entregar o resumo e a proposta de commits (ver **Git e revisão**).

## Git e revisão

- **Nunca commitar sem pedido explícito.** Conclua a tarefa, deixe as mudanças no working tree e pare para revisão. `git commit`, `--amend`, `push`, `tag`, `rebase`, `reset --hard`, `checkout -- .` e `stash` só com autorização explícita do usuário.
- **Não fazer `git add` para "deixar pronto".** Staging esconde o diff do `git diff` comum e o hook de pre-commit roda `ultracite fix` nos arquivos staged, alterando conteúdo antes da revisão. Stage só quando o commit já foi aprovado.
- **Ao concluir, entregue:** arquivos tocados, o que mudou e por quê, resultado do `pnpm check`/smoke e uma **proposta de commits** (tipo, mensagem e arquivos por commit). Mudou mais de um assunto? Proponha a divisão, não decida sozinho.
- **Aguarde a revisão.** "Finaliza", "termina aí" ou "pode seguir" não são permissão para commit. Só execute depois de um pedido do tipo "commita" ou "pode commitar com essa divisão".
- **Não commitar trabalho alheio.** Arquivos já sujos na árvore antes da tarefa não entram no commit sem aviso; se ficarem de fora, diga quais.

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
