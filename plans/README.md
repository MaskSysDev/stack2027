# Planos de Execução para Agentes de IA — `stack2027`

Esta pasta contém planos estruturados em Markdown para orientar agentes de IA (e desenvolvedores) na evolução incremental do monorepo **stack2027**.

O objetivo do `stack2027` é atuar como um **boilerplate seguro, tipado e modular** para múltiplos domínios de produto — como **e-commerce, plataformas de vídeo, lanchonetes, barbearias e sistemas SaaS** — compartilhando uma base comum de infraestrutura, design system, autenticação, autorização (**RBAC + ABAC**) e contratos de domínio.

---

## Protocolo de Execução para Agentes de IA

Antes de executar qualquer plano desta pasta, o agente **deve** seguir esta ordem:

0. **Executar o bootstrap de ambiente:** [plano 000](./000-bootstrap-environment.md) (Docker, `.env.schema` e baseline `pnpm check`) antes de qualquer plano de feature.
1. **Ler as regras obrigatórias do repositório:**
   - [AGENTS.md](../AGENTS.md) na raiz do monorepo (stack TanStack-first, proibições do `biome.json`, regras de `@stack2027/ui`, Git e revisão).
   - [README.md](../README.md) e os `README.md` dos workspaces afetados.
2. **Inspecionar o plano escolhido do início ao fim:**
   - Respeitar a seção de **Escopo e Não-Escopo** para não antecipar fases futuras sem pedido explícito.
   - Usar `apps-examples/` e `packages-examples/` apenas como referência de ponto de partida; **sempre adaptar** para as regras atuais de `biome.json` (Ultracite, sem barrel files, idioma e tipagem estrita).
3. **Executar em fases atômicas:**
   - Seguir a ordem das fases (contratos → banco → auth/políticas → API → app/UI → validação).
   - Usar `catalog:` em `pnpm-workspace.yaml` para toda dependência compartilhada ou nova.
   - Nunca colocar secrets em `src/config/*` (bundle público do cliente).
   - Nunca confiar apenas em guards de rota (`beforeLoad`) para segurança: toda `createServerFn` e procedure tRPC deve validar sessão, RBAC e ABAC no servidor.
4. **Validar antes de concluir:**
   - Executar `pnpm check` (`ultracite check` + `vp run -r check-types`) e garantir 100% de aprovação.
   - Executar smoke tests das rotas, fluxos de autenticação, negação de acesso (`401`/`403`) e CRUD.
   - Atualizar o `README.md` da raiz e do workspace tocado (comandos, variáveis, rotas, estágio) na mesma entrega; documentação desatualizada reprova o plano.
   - Não duplicar tipos em Markdown: TypeScript é a fonte da verdade; referencie `@stack2027/contracts/*` e os símbolos reais.
5. **Respeitar o fluxo de Git:**
   - **Nunca commitar** ou fazer `git add` sem pedido explícito do usuário.
   - Entregar ao final: arquivos tocados, resumo das mudanças, resultado da validação e proposta de divisão de commits.

---

## Arquitetura Alvo e Responsabilidade dos Pacotes

Para que o boilerplate suporte múltiplos produtos sem acoplamento, cada pacote em `packages/` tem responsabilidade única e fronteira explícita:

| Pacote                 | Responsabilidade                                                                                                                                                                                                    | O que **PODE** importar                                                                                                               | O que **NÃO PODE** importar                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `@stack2027/config`    | Presets de `tsconfig` (`base`, `react`, `node`) e configurações estáticas de tooling.                                                                                                                               | Nenhum código de runtime.                                                                                                             | Apps ou pacotes de domínio.                                                  |
| `@stack2027/contracts` | Contratos puros de domínio: schemas `zod`, DTOs, códigos de erro, definição declarativa de papéis/permissões (RBAC) e políticas/atributos (ABAC).                                                                   | `zod` e tipos puros TypeScript.                                                                                                       | Drizzle, Better Auth server, tRPC, React, `process.env`.                     |
| `@stack2027/db`        | Conexão PostgreSQL + Drizzle ORM, schemas de tabelas, `relations`, migrations e fábrica `createDb(env)`.                                                                                                            | `drizzle-orm`, `pg`, `@stack2027/contracts`.                                                                                          | Better Auth, tRPC, React, UI.                                                |
| `@stack2027/auth`      | Configuração do Better Auth (`createAuth`), adapter Drizzle, plugin `admin` + `createAccessControl`, client helpers e motor de avaliação **RBAC + ABAC** (`evaluatePolicy` / `assertPolicy`).                       | `better-auth`, `@stack2027/db`, `@stack2027/contracts`.                                                                               | tRPC, componentes React de UI.                                               |
| `@stack2027/api`       | Camada de API tipada (tRPC): contexto (`session`, `db`, `actor`), middlewares de autenticação/autorização e routers de domínio (`tasks`, `users`, futuros módulos).                                                 | `@trpc/server`, `@stack2027/auth`, `@stack2027/db`, `@stack2027/contracts`.                                                           | React, componentes de `packages/ui`, rotas do app.                           |
| `@stack2027/ui`        | Design system compartilhado (shadcn/ui sobre Base UI), shells, layouts, wrappers de form (`@tanstack/react-form`), tabela reutilizável (`@tanstack/react-table` em `components/data-table/`) e blocos props-driven. | React, `@base-ui/react`, TanStack Router/Table/Form, `@stack2027/contracts` (apenas tipos/schemas de apresentação quando necessário). | `@stack2027/db`, `@stack2027/auth` server, `@stack2027/api` server, secrets. |

### Regra de Ouro sobre Exports (`noBarrelFile`)

O repositório aplica a regra `noBarrelFile` do Ultracite/Biome. Portanto, novos pacotes (`contracts`, `db`, `auth`, `api`) **não devem** usar `index.ts` re-exportando múltiplos módulos. Todos os imports devem usar **subpath exports** explícitos declarados no `package.json` (ex.: `@stack2027/contracts/tasks`, `@stack2027/auth/policy`, `@stack2027/api/routers/app`), seguindo o padrão de [@stack2027/ui](../packages/ui/README.md).

### Padrões Obrigatórios de Dados e Tabelas (`TanStack Query` + `DataTable`)

- **TanStack Query + SSR (`@tanstack/react-router-ssr-query`):**
  - Criar uma instância de `QueryClient` por requisição em `getRouter()` (nunca singleton global no servidor, evitando vazamento de cache entre usuários).
  - Pré-carregar dados nos `loader`s com `loaderDeps` + `queryClient.ensureQueryData(...)` e consumir nos componentes com `useSuspenseQuery` / `useQuery` (`placeholderData: keepPreviousData` em tabelas paginadas). Nunca buscar dados em `useEffect`.
  - Encaminhar cookies/headers da requisição atual em chamadas SSR autenticadas e executar `queryClient.clear()` + `router.invalidate()` no `signOut()` ou troca de conta.
- **TanStack Table (`@stack2027/ui/components/data-table/*`):**
  - Manter `components/data-table/` em `@stack2027/ui` 100% **props-driven** sobre `@tanstack/react-table` e `ui/table`, sem importar `trpc`, `auth` ou rotas.
  - Usar paginação, ordenação e filtros **server-side** (`manualPagination`, `manualSorting`, `manualFiltering`) com contrato paginado padrão em `@stack2027/contracts` (`{ items, total, page, pageSize, pageCount }`).
  - Usar _search params_ validados com `zod` (`validateSearch`) como fonte de verdade de filtros, ordenação e página (resetando `page: 1` ao alterar filtros/busca).
  - Aplicar RBAC/ABAC no SQL (filtro de linhas no servidor) e na camada de colunas/ações da UI (apenas UX).

---

## Índice de Planos

| ID                                         | Título                                              | Status      | Escopo Principal                                                                                                                                                                         |
| ------------------------------------------ | --------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [000](./000-bootstrap-environment.md)      | Bootstrap de Ambiente e Baseline                    | `Concluído` | Toolchain, `.env.schema`/`.env.example` no `apps/admin`, validação do Docker/PostgreSQL local e baseline `pnpm check`.                                                                   |
| [001](./001-admin-auth-rbac-abac-tasks.md) | Autenticação, RBAC/ABAC e CRUD de Tasks no AdminSys | `Pendente`  | Contratos, `@stack2027/db`, `@stack2027/auth` (Better Auth `superadmin`/`admin`/`user` + ABAC), `@stack2027/api` (tRPC), Auth UI e CRUD de `tasks` + gestão de `/users` em `apps/admin`. |
| [002](./002-testing-and-ci.md)             | Estratégia de Testes e CI                           | `Pendente`  | `vp test` (Vitest embutido), Testing Library, Playwright (Chromium), PostgreSQL isolado e GitHub Actions como gate de qualidade.                                                         |
| `003-audit-log-and-security-hardening.md`  | Auditoria e Hardening de Segurança                  | Planejado   | Tabela e trilha de auditoria, middlewares, rate limiting persistente e rotação/revogação de sessões.                                                                                     |
| `004-web-auth-and-shared-account.md`       | Autenticação Compartilhada no SiteSys               | Planejado   | Integração do núcleo `@stack2027/auth` + `@stack2027/api` no app público, perfil e recuperação de senha.                                                                                 |
| `005-multi-tenant-unit-context.md`         | Contexto Multi-tenant e ABAC                        | Planejado   | Extensão opcional de atributos com `organizationId`, `storeId` ou `unitId`.                                                                                                              |
| `006-domain-modules-blueprints.md`         | Blueprints de Módulos de Domínio                    | Planejado   | Módulos plugáveis sobre os contratos comuns, como catálogo, pedidos, agendamentos e mídia.                                                                                               |

> Planos com o nome em `código` ainda não existem no repositório; viram link quando o arquivo for criado.

> Para criar novos planos compatíveis com agentes de IA, utilize [o template padrão](./_template.md).
