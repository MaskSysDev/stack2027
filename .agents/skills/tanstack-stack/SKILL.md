---
name: tanstack-stack
description: Define TanStack como a stack padrão do repositório e roteia a tarefa para o pacote certo (Start, Router, Query, Table, Form) antes de escrever código. Use ao criar rotas, loaders, server functions, data fetching, tabelas, formulários ou ao avaliar adicionar uma biblioteca equivalente.
---

# TanStack é a stack padrão

Este repositório é **TanStack-first**: TanStack Start em todas as aplicações, com
Router, Query, Table e Form como escolhas padrão. Uma biblioteca equivalente só
entra com pedido explícito do usuário.

O `AGENTS.md` e o código existente vencem esta skill. Se algo aqui conflitar com
eles, siga o `AGENTS.md` e explique o descarte.

## Mapa de decisão

| Necessidade | Escolha | Não use sem pedido |
| --- | --- | --- |
| Rotas, SSR, code splitting | TanStack Start + Router (file-based) | Next.js, Remix, React Router DOM |
| Dados de servidor, cache, revalidação | `@tanstack/react-query` (+ `@tanstack/react-router-ssr-query`) | SWR, Apollo, axios como camada de dados |
| Formulários e validação | `@tanstack/react-form` + `zod` | react-hook-form, formik |
| Tabelas, sorting, filtros, paginação | `@tanstack/react-table` | AG Grid, MUI DataGrid, tabelas ad-hoc |
| Server / API | server functions (`createServerFn`) | route handlers estilo Next, Express |
| Estado global | router + query + `@tanstack/store` | Redux, Zustand, Jotai, MobX |
| Virtualização | `@tanstack/react-virtual` | react-window |
| Validação de schema | `zod` (já no `catalog:`) | yup, joi |

`import` de `next/*`, `react-router-dom`, `swr`, `react-hook-form` e similares é
bloqueado pelo `noRestrictedImports` no `biome.json`.

## Estado do workspace

- `apps/web` (SiteSys, 3001) e `apps/admin` (AdminSys, 3002): TanStack Start, rotas `_home` / `_admin`.
- `packages/ui`: design system shadcn/ui sobre Base UI. Componente novo vai aqui, não no app.
- Instalados: `@tanstack/react-start`, `@tanstack/react-router`, `-router-devtools`, `-router-ssr-query`, `@tanstack/react-form`, `@tanstack/react-query` (+ devtools).
- Ainda não instalados: `@tanstack/react-table`, `@tanstack/react-virtual`, `@tanstack/store` direto. Ao precisar, use `catalog:` no `pnpm-workspace.yaml`, nunca versão solta no package.
- Fase atual: layouts e componentes props-driven, sem DB/auth/API. Não antecipe essas camadas.

## Como consultar

Skills oficiais vendorizadas (ocultas; carregue por `@`):

- `@react-start` — bindings React do Start, `createStart`, `useServerFn`, server components.
- `@react-router` — hooks, loaders, `Link`, `Outlet`, `CatchBoundary`, SSR/hydration.
- `@start-server-core` — runtime do servidor, request/response, cookies, contexto.

Documentação atualizada via context7 (preferir a versão instalada):

- `/tanstack/start`, `/tanstack/router`, `/tanstack/query`, `/tanstack/table`, `/tanstack/form`.

Ordem de consulta: skill oficial do tema → context7 → código existente no repo.
Não invente API: as versões 1.170+ mudam nomes com frequência.

## Anti-padrões neste repo

- `useEffect` para buscar dados: use `queryOptions` + loader ou `useSuspenseQuery`.
- Estado global paralelo ao router: search params são a fonte de verdade de filtros.
- `fetch` cru dentro de componente: Isole em server function ou query.
- Componente de tela dentro de `apps/*/src/components` quando deveria estar em `packages/ui`.
- Duplicar lógica de auth/DB antes da fase correspondente do `plan-stack2027.md`.
- Adicionar dependência sem antes checar se um pacote TanStack já cobre.

## Checklist antes de adicionar dependência

1. Existe pacote TanStack para isso? Se sim, use.
2. Já está no `catalog:`? Se não, adicione lá primeiro.
3. É compartilhada entre apps? Então declare em `packages/ui` ou `packages/config`, não nos dois apps.
4. A tarefa pediu? Se não, pergunte antes de instalar.
