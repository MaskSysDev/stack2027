# Plano 002 — Estratégia de Testes e CI

> **Status:** `Concluído`  
> **App(s) afetado(s):** `apps/web`, `apps/admin`  
> **Pacotes afetados:** raiz, `packages/contracts`, `packages/db`, `packages/auth`, `packages/api`, `packages/ui`  
> **Pré-requisitos:** plano 000 concluído; plano 001 concluído ou em execução com comandos estáveis  
> **Plano seguinte:** [003 - Governança de Roles, Permissões e Autorização](./003-rbac-abac-governance.md)

---

## 1. Objetivo

Criar uma estratégia verificável de testes e validação contínua para o monorepo antes da integração de módulos mais complexos.

Resultado esperado ao final:

1. `pnpm check` continua sendo o gate local determinístico.
2. Testes unitários e de integração cobrem contratos, políticas, consultas de banco, API e componentes reutilizáveis.
3. Testes E2E cobrem os fluxos críticos das duas aplicações.
4. GitHub Actions executa lint, tipos, testes, builds e smoke E2E em pull requests e pushes relevantes.
5. Ambientes de CI possuem PostgreSQL, variáveis públicas seguras e dados de seed isolados.

Este plano não substitui testes escritos junto com o plano 001; ele estabelece a infraestrutura e o mínimo de qualidade exigido por planos seguintes.

## 2. Escopo e Não-Escopo

### Dentro do escopo

- Definir a divisão entre testes unitários, integração e E2E.
- Usar o Vitest embutido no Vite+ (`vp test`) e adicionar utilitários de teste compatíveis com TanStack.
- Adicionar Playwright para fluxos do navegador (Chromium por padrão).
- Criar scripts raiz e por workspace quando necessário.
- Provisionar PostgreSQL nos jobs de integração.
- Criar workflow de GitHub Actions.
- Cobrir testes positivos e negativos de autenticação e autorização após o plano 001.
- Adicionar fixtures, helpers e factories fora do bundle das aplicações.
- Atualizar documentação dos workspaces e da raiz com os comandos de teste.

### Fora do escopo

- Implementar auditoria persistente ou revogação de sessões.
- Implementar login compartilhado no SiteSys.
- Implementar multi-tenancy.
- Configurar deploy de produção, preview hospedado ou providers externos.
- Criar E2E para todas as páginas antes de estabilizar o fluxo funcional.
- Antecipar módulos de domínio específicos.

## 3. Decisões de Arquitetura e Contratos

### 3.1. Ferramentas

- **Vitest via `vp test`:** testes unitários e integração. O Vite+ 1.6 já embute `vitest@5.1.x`; **não** adicionar `vitest` avulso ao `catalog:`.
- **Testing Library (`@testing-library/react` + `@testing-library/user-event`):** componentes React e interações leves.
- **Playwright (`@playwright/test`):** navegador real para smoke E2E em Chromium.
- **PostgreSQL 18:** integração de banco no CI.
- **GitHub Actions:** execução de qualidade em pull requests e branches protegidas.

Toda dependência compartilhada deve entrar no `catalog:` de `pnpm-workspace.yaml`; dependências exclusivas de um workspace podem permanecer em seu `package.json`. Exceção: se os tipos do Vitest não resolverem via `vite-plus`, adicionar `vitest` na **mesma versão embutida** como devDependency da raiz, fora do catálogo. O ambiente DOM sai de `vp test --dom` (happy-dom); `jsdom` só se houver necessidade comprovada.

Não reutilizar servidores, bancos ou arquivos de ambiente reais entre jobs e execuções.

### 3.2. Pirâmide mínima

| Tipo       | Localização sugerida                       | Objetivo                                                                |
| ---------- | ------------------------------------------ | ----------------------------------------------------------------------- |
| Unitário   | próximo ao módulo ou em `test/unit`        | schemas Zod, política RBAC/ABAC, helpers puros e transformação de dados |
| Integração | próximo ao pacote ou em `test/integration` | Drizzle, Better Auth, tRPC, migrações e isolamento de sessão            |
| Componente | próximo ao componente em `*.test.tsx`      | estados, acessibilidade básica e interações de UI props-driven          |
| E2E        | `apps/admin/e2e` e `apps/web/e2e`          | login/logout, navegação, dashboard, usuários/tasks e rotas públicas     |

Testes devem ser determinísticos: sem sleeps arbitrários, acesso à rede externa ou dependência de estado compartilhado.

### 3.3. Scripts

O pacote raiz deve expor scripts estáveis:

- `test`: `vp test run` (execução única).
- `test:watch`: `vp test watch`.
- `test:e2e`: `playwright test` (Chromium).
- `test:e2e:ui`: `playwright test --ui`.
- Na raiz, `test`: `vp run -r test` para agregar os workspaces.

Os scripts finais devem respeitar os scripts existentes e não substituir `pnpm check` como gate de lint/tipos.

### 3.4. Contrato de ambiente no CI

- Usar `.env.example` e `.env.schema` já definidos pelo plano 000. Hoje apenas `apps/admin` possui esses arquivos; `apps/web` recebe o seu no plano 004, então o E2E do site usa somente as variáveis mínimas criadas no próprio job.
- Fixar Node via `.nvmrc` + `engines` (este plano) e pnpm via `packageManager`; não depender da versão instalada na máquina.
- Criar secrets fictícios apenas no ambiente de CI.
- `BETTER_AUTH_SECRET` deve ter pelo menos 32 caracteres.
- PostgreSQL deve usar banco isolado por job e ser encerrado ao fim da execução.
- Dados de seed devem ser recriados em cada integração/E2E.
- Nenhum segredo real pode ser colocado em workflow, fixture ou arquivo rastreado.

### 3.5. Política de cobertura

Cobertura deve proteger comportamento, não atingir um número cego:

- Cenários positivos e negativos da política de autorização.
- Propriedades obrigatórias dos schemas de domínio.
- Negação de acesso a recursos de outros usuários/atributos.
- Paginação, filtros, ordenação e estados vazios.
- Migrações aplicadas sobre banco limpo.
- Fluxos críticos de login, sessão expirada e logout.

## 4. Plano de Execução por Fases

### Fase 1 — Baseline e dependências

- **Arquivos alvo:**
  - `pnpm-workspace.yaml`
  - `package.json` (`engines`, scripts)
  - `.nvmrc`
  - `apps/admin/package.json`
  - `apps/web/package.json`
  - pacotes afetados pelos testes
- **Passos executáveis:**
  1. Confirmar que `pnpm check` passa no estado atual.
  2. Adicionar Testing Library e Playwright via `catalog:`; **não** adicionar `vitest` (vem do Vite+). Validar se os tipos de `vitest` resolvem; se não, `vitest@5.1.x` como devDependency da raiz, fora do catálogo.
  3. Declarar `.nvmrc` com a major atual do ambiente e `engines.node` correspondente no `package.json` raiz.
  4. Declarar scripts de teste por workspace e o agregador na raiz.
  5. Confirmar que os novos pacotes não introduzem imports proibidos ou barrels.
- **Critério de conclusão:** `pnpm install` e `pnpm check` passam sem alterações funcionais.

### Fase 2 — Harness unitário e de integração

- **Arquivos alvo:**
  - configuração de `vp test` (se necessária)
  - arquivos de teste dos módulos existentes
  - `packages/*/test/**`
- **Passos executáveis:**
  1. Configurar o `vp test` no workspace (Vitest embutido), sem instalar um runner paralelo.
  2. Criar setup comum para DOM (`--dom`/happy-dom), timezone e cleanup.
  3. Adicionar testes de schemas e helpers primeiro.
  4. Adicionar integração com PostgreSQL somente depois que o plano 001 fornecer o banco.
  5. Testar RBAC/ABAC com cenários permitidos e negados.
- **Critério de conclusão:** testes unitários e de integração passam isoladamente e com banco limpo.

### Fase 3 — Componentes e E2E

- **Arquivos alvo:**
  - testes próximos aos componentes
  - `apps/admin/e2e/**`
  - `apps/web/e2e/**`
  - configuração do Playwright
- **Passos executáveis:**
  1. Instalar browsers localmente: `pnpm exec playwright install chromium` (adicionar `--with-deps` quando faltarem bibliotecas do sistema).
  2. Criar fixtures de sessão e seed previsíveis.
  3. Cobrir login/logout, `/dashboard`, `/users` e `/tasks`.
  4. Cobrir páginas públicas críticas do SiteSys.
  5. Conferir tema claro/escuro e viewport mobile nos fluxos críticos.
- **Critério de conclusão:** E2E passa em modo clean start, sem estado residual entre testes.

### Fase 4 — GitHub Actions

- **Arquivos alvo:**
  - `.github/workflows/ci.yml`
  - configuração de cache do pnpm
  - scripts de setup/seed
- **Passos executáveis:**
  1. Configurar pnpm via `packageManager` (`pnpm/action-setup`) e Node via `.nvmrc` (`actions/setup-node` com `node-version-file`).
  2. Rodar `pnpm install --frozen-lockfile`.
  3. Provisionar PostgreSQL 18 com healthcheck e banco isolado por job.
  4. Executar `pnpm check` — ele já roda `vp build` nos apps via `check-types`; não repetir build em passo separado.
  5. Executar testes unitários/integração e, em seguida, `pnpm exec playwright install --with-deps chromium`. **Não** cachear os browsers: no Linux o restore custa o mesmo que o download e as dependências de sistema não são cacheáveis.
  6. Iniciar apps e executar smoke/E2E com arquivos de ambiente criados no job.
  7. Publicar resultados e artefatos de falha do Playwright sem secrets.
- **Critério de conclusão:** workflow passa em branch limpa e falha antes de merge ao detectar regressões.

### Fase 5 — Documentação e handoff

- **Arquivos alvo:**
  - `README.md`
  - `apps/admin/README.md`
  - `apps/web/README.md`
  - READMEs dos pacotes testados
- **Passos executáveis:**
  1. Documentar comandos locais unitários, integração e E2E.
  2. Documentar provisionamento do PostgreSQL para testes.
  3. Descrever o fluxo mínimo exigido em pull requests.
  4. Vincular este plano aos planos de auth e de auditoria/segurança.
- **Critério de conclusão:** um novo colaborador consegue executar o gate completo por comandos documentados.

## 5. Checklist de Validação Final

- [x] `pnpm check` passa no workspace.
- [x] Testes unitários passam sem PostgreSQL (contracts/RBAC-ABAC; workspaces sem suíte usam `--passWithNoTests`).
- [x] Integração usa banco limpo e isolado (fixtures criam/limpam dados próprios).
- [x] Cenários positivos e negativos de RBAC/ABAC estão cobertos.
- [x] E2E AdminSys passa em desktop e viewport mobile relevante.
- [x] Smoke E2E SiteSys passa em tema claro e escuro e inclui navegação mobile.
- [x] Workflow de CI usa lockfile congelado.
- [x] Node fixado por `.nvmrc` + `engines` e pnpm pelo `packageManager`.
- [x] CI provisiona PostgreSQL com healthcheck.
- [x] Chromium instalado no CI com `playwright install --with-deps` (sem cache de browsers).
- [x] Nenhum secret real aparece em workflows, logs ou fixtures.
- [x] Documentação contém comandos completos de validação.
- [x] Nenhum commit realizado sem autorização explícita do usuário.

> Nota: a base de CI/E2E e os gates críticos estão implementados. Harness DOM/setup comum e novas suítes de componentes/DB smoke ficam para quando houver código que justifique esses testes (evitar teste artificial).
