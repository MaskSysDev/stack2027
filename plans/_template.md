# Plano NNN — Título Curto e Objetivo

> **Status:** `Pendente` | `Em andamento` | `Concluído`  
> **App(s) afetado(s):** `apps/...`  
> **Pacotes afetados:** `packages/...`  
> **Pré-requisitos:** listar planos anteriores ou infraestrutura necessária (ex.: PostgreSQL via Docker).

---

## 1. Objetivo

Descrever claramente o problema resolvido, o resultado esperado ao final da execução e como isso se encaixa no boilerplate `stack2027`.

## 2. Escopo e Não-Escopo

### Dentro do escopo

- Item 1
- Item 2

### Fora do escopo (não antecipar)

- Item que pertence a um plano futuro

## 3. Decisões de Arquitetura e Contratos

- **Responsabilidades por pacote:** quais arquivos/contratos entram em `contracts`, `db`, `auth`, `api`, `ui` e `apps/*`.
- **Contratos de dados (`zod` / TypeScript):** entradas, saídas, paginação/filtros e códigos de erro.
- **Dados e UI (`TanStack Query` + `DataTable`):** `validateSearch` + `loaderDeps`/`ensureQueryData`, estratégia de invalidação de cache e uso de `@stack2027/ui/components/data-table/*` (`manualPagination`/`manualSorting`/`manualFiltering`) quando houver listagem.
- **Regras de autorização (RBAC + ABAC):** papéis, permissões e atributos avaliados no servidor.
- **Segurança:** validação de entrada, prevenção de IDOR/CSRF/vazamento em SSR, `queryClient.clear()` no logout, variáveis de ambiente via Varlock.
- **Tipos e documentação:** TypeScript é a fonte da verdade; o plano referencia contratos (`@stack2027/contracts/...`) em vez de duplicar tipos. JSDoc/comentários em pt-BR explicam intenção e invariantes.

## 4. Plano de Execução por Fases

### Fase 1 — Nome da Fase

- **Arquivos alvo:** listar caminhos exatos.
- **Passos executáveis:**
  1. Passo objetivo 1.
  2. Passo objetivo 2.
- **Critério de conclusão da fase:** comando ou verificação objetiva.

### Fase 2 — Nome da Fase

- ...

## 5. Checklist de Validação Final

- [ ] `pnpm check` (`ultracite check` + `vp run -r check-types`) passando sem erros.
- [ ] Smoke test das rotas afetadas (SSR + cliente, incluindo `ensureQueryData` e search params).
- [ ] Testes de autorização positiva e negativa (`401` não autenticado, `403` sem papel/atributo).
- [ ] Tema claro/escuro, responsividade mobile e acessibilidade conferidos (incluindo tabela/paginação/filtros se houver).
- [ ] Nenhuma variável sensível exposta em `src/config/*` ou no bundle do cliente.
- [ ] `README.md` da raiz e dos workspaces alterados atualizados (comandos, variáveis, rotas, estágio); nenhum tipo duplicado em Markdown — TypeScript é a fonte da verdade (sem commitar sem pedido do usuário).
