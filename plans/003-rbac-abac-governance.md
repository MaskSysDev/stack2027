# Plano 003 - Governança de Roles, Permissões e Autorização

> **Status:** `Concluído`
> **App(s) afetado(s):** `apps/admin`
> **Pacotes afetados:** `packages/contracts`, `packages/auth`, `packages/api`, `packages/ui`
> **Pré-requisitos:** plano 000 concluído; plano 001 concluído; plano 002 concluído ou em execução com testes estabilizados
> **Plano seguinte:** `004-audit-log-and-security-hardening.md`

---

## 1. Objetivo

Formalizar a governança da autorização do AdminSys em torno da matriz RBAC existente e das políticas ABAC puras já presentes no repositório.

Resultado esperado ao final:

1. Papéis, ações e permissões têm uma API e uma representação administrativa verificáveis.
2. Toda alteração de role, banimento, revogação ou atribuição administrativa usa a mesma hierarquia e as mesmas políticas.
3. A UI mostra somente ações autorizadas para o ator, sem depender dessa ocultação como controle de segurança.
4. A API revalida RBAC, ABAC e estado da conta em todo ponto de entrada.
5. O sistema está preparado para evoluir sem expandir condicionais espalhadas entre rotas e componentes.

Este plano não implementa auditoria persistente, mas define os pontos de integração para o plano seguinte registrar mudanças relevantes.

## 2. Escopo e Não-Escopo

### Dentro do escopo

- Revisar e consolidar a fonte declarativa de roles, recursos e ações.
- Definir regras formais de criação, promoção, rebaixamento, banimento e exclusão de contas.
- Consolidar decisões administrativas em `@stack2027/contracts/abac`.
- Reutilizar `@stack2027/auth/policy` como adaptador servidor das decisões puras.
- Proteger procedures de usuários e sessões contra hierarquia incorreta, autoação indevida e IDOR.
- Exibir no AdminSys uma visão administrativa read-only da matriz efetiva por papel.
- Adicionar testes positivos e negativos para todas as ações administrativas.
- Definir extensões estáveis para atributos futuros, como `tenantId`, `unitId` ou `organizationId`.
- Atualizar os READMEs e o índice dos planos.

### Fora do escopo (não antecipar)

- Persistência de trilha de auditoria e consulta histórica.
- Middleware global de auditoria ou retenção de logs.
- RBAC por produto, organização ou unidade física.
- Criação dinâmica de roles por usuário final.
- Delegação de permissões em tempo de execução por interface gráfica.
- OAuth, 2FA ou recuperação de senha real.
- Integração de autenticação no SiteSys.

## 3. Decisões de Arquitetura e Contratos

### 3.1. Fonte da verdade

A matriz declarativa continua em `@stack2027/contracts/rbac`:

- `ROLES`
- `ROLE_LEVEL`
- `STATEMENTS`
- `ROLE_PERMISSIONS`
- `hasPermission`
- `hasRoleAtLeast`

Papéis, ações e recursos devem continuar definidos em código. READMEs e planos referenciam esses símbolos e não mantêm cópias paralelas das listas fechadas.

### 3.2. Modelo de decisão

A autorização administrativa continua baseada em dois níveis:

1. **RBAC:** o papel do ator possui a ação no recurso.
2. **ABAC:** os atributos do ator e do alvo respeitam hierarquia, vinculação e regras de autoproteção.

`@stack2027/contracts/abac` permanece puro e retorna `PolicyDecision`. `@stack2027/auth/policy` converte erros de domínio em `AuthorizationError` e adapta a sessão para `ActorContext`.

Toda API e todo guard de dados devem reexecutar essas decisões no servidor. A UI usa o mesmo resultado apenas para mostrar ou ocultar controles.

### 3.3. Hierarquia e ações administrativas

As regras obrigatórias são:

- `banned: true` não pode executar ações administrativas ou acessar tarefas protegidas.
- Um ator não pode banir ou excluir a própria conta.
- Um ator não pode alterar uma conta de nível hierárquico igual ou superior.
- Somente `superadmin` pode promover ou rebaixar contas para `admin` ou `superadmin`.
- `admin` pode criar e gerenciar apenas contas elegíveis para seu nível.
- A alteração de role deve validar o papel atual, o papel de destino e a hierarquia no momento da chamada.
- O estado atual do banco prevalece sobre dados enviados pela interface.

Os contratos precisam validar entradas, mas os procedures continuam responsáveis por recarregar o alvo antes da autorização.

### 3.4. Sessões

As operações sobre sessões usam recursos e ações existentes em `STATEMENTS.session`.

- `session.list` exige o ator e o escopo administrativamente permitidos.
- `session.revoke` exige hierarquia compatível com o usuário proprietário da sessão.
- `session.delete` permanece reservado ao `superadmin`, desde que o ator possa executar essa ação.
- A revogação de uma sessão própria não pode depender apenas da UI.

A implementação pode começar com os procedimentos existentes sem criar banco novo além do que Better Auth já persiste.

### 3.5. UI administrativa

A rota `/users` deve continuar server-driven:

- `validateSearch` contém filtros e paginação.
- `loaderDeps` pré-carrega a query correspondente.
- `useQuery` usa os estados de loading e placeholder existentes.
- alterações de role e banimento invalidam a coleção de usuários e a sessão afetada, quando aplicável.
- o feedback usa `sonner`.

Quando houver uma nova tela de matriz efetiva, ela deve ser read-only e props-driven, sem importações de banco ou Better Auth.

### 3.6. Preparação para scope

O contexto futuro de autorização pode incluir atributos opcionais, por exemplo `tenantId`, `unitId` ou `organizationId`, mas o plano não deve adicionar esses valores ao banco ou às rotas neste momento.

Os contratos devem manter um ponto de extensão claro em `ActorContext` e nos atributos de recurso sem tornar as políticas atuais dependentes de tenant.

## 4. Plano de Execução por Fases

### Fase 1 — Governança dos contratos

- **Arquivos alvo:**
  - `packages/contracts/src/rbac.ts`
  - `packages/contracts/src/abac.ts`
  - `packages/contracts/src/rbac.test.ts`
  - `packages/contracts/src/abac.test.ts`
- **Passos executáveis:**
  1. Revisar papéis, recursos e ações existentes, removendo qualquer duplicação introduzida em planos anteriores.
  2. Consolidar a hierarquia de usuários em funções reutilizáveis.
  3. Cobrir criação, promoção, rebaixamento, banimento, exclusão, sessions e autoproteção.
  4. Preservar `PolicyDecision` como retorno puro e tipado.
- **Critério de conclusão:** testes unitários passam e cobrem matriz positiva, negativa e hierarquia.

### Fase 2 — Adaptador servidor e API

- **Arquivos alvo:**
  - `packages/auth/src/policy.ts`
  - `packages/api/src/trpc.ts`
  - `packages/api/src/routers/user.ts`
  - `packages/api/src/routers/task.ts`
- **Passos executáveis:**
  1. Garantir que `protectedProcedure` rejeite sessão ausente ou ator banido.
  2. Garantir que `requirePermission` consulte a matriz declarativa.
  3. Recarregar o usuário alvo no banco antes de `setRole`, `toggleBan` e futuras operações sensíveis.
  4. Revalidar ABAC no resolver após carregar o recurso.
  5. Retornar `401` para sessão ausente e `403` para papel ou atributo insuficiente.
- **Critério de conclusão:** nenhum procedure administrativo aceita estado enviado pelo cliente no lugar do estado atual do banco.

### Fase 3 — UI e fluxos administrativos

- **Arquivos alvo:**
  - `apps/admin/src/routes/_admin/users.tsx`
  - `apps/admin/src/routes/_admin/route.tsx`
  - blocos compartilhados em `packages/ui/src/components/blocks/`
- **Passos executáveis:**
  1. Garantir que a navegação `/users` siga apenas os papéis do ator autorizado.
  2. Desativar ou ocultar controles não autorizados pela política.
  3. Impedir ações sobre a própria conta e sobre contas de nível igual ou superior.
  4. Invalidação correta de queries após role, banimento ou revogação.
  5. Conferir estados vazio, loading, erro e sucesso.
- **Critério de conclusão:** a interface não oferece ações proibidas e mantém estados consistentes após mutações.

### Fase 4 — Testes ponta a ponta

- **Arquivos alvo:**
  - testes unitários dos contratos
  - testes de integração da API
  - fixtures E2E da aplicação AdminSys
- **Passos executáveis:**
  1. Cobrir os cenários positivos e negativos da matriz.
  2. Cobrir IDOR em tarefas e operações administrativas.
  3. Cobrir alteração de role, rebaixamento, banimento e desbanimento.
  4. Cobrir sessão banida e sessão revogada.
  5. Cobrir os fluxos em desktop e mobile.
- **Critério de conclusão:** os cenários do plano 001 continuam aprovados e novos cenários de governança passam isoladamente.

### Fase 5 — Documentação e handoff

- **Arquivos alvo:**
  - `README.md`
  - `packages/contracts/README.md`
  - `packages/auth/README.md`
  - `packages/api/README.md`
  - `apps/admin/README.md`
  - `plans/README.md`
- **Passos executáveis:**
  1. Documentar o modelo RBAC/ABAC e os símbolos-fonte.
  2. Documentar invariantes de hierarquia e a sequência RBAC seguida de ABAC.
  3. Vincular este plano ao plano de auditoria seguinte.
  4. Confirmar que nenhum README duplica listas fechadas.
- **Critério de conclusão:** um novo colaborador consegue implementar uma ação nova seguindo um único fluxo documentado.

## 5. Matriz de Verificação de Segurança e Autorização

| Cenário                                               | Comportamento esperado                                      |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| Usuário anônimo chama procedure administrativa        | `401 UNAUTHORIZED`                                          |
| Usuário comum chama `user.list` ou `user.setRole`     | `403 FORBIDDEN`                                             |
| Usuário comum tenta alterar role ou banir conta       | `403 FORBIDDEN`                                             |
| Admin tenta alterar `superadmin` ou outro `admin`     | `403 FORBIDDEN`                                             |
| Admin tenta promover conta acima de `user`            | `403 FORBIDDEN`                                             |
| Superadmin altera uma conta elegível                  | Operação permitida                                          |
| Ator tenta banir ou excluir a própria conta           | `403 FORBIDDEN`                                             |
| Cliente envia role ou estado divergente do banco      | Estado atual do banco prevalece                             |
| Conta banida usa sessão anterior                      | `403 FORBIDDEN` ou redirect seguro para `/login`            |
| Usuário tenta IDOR em tarefa ou sessão alheia         | `403 FORBIDDEN`                                             |
| Usuário comum tenta alterar lock ou assignee          | `403 FORBIDDEN`                                             |
| Admin tenta alterar tarefa bloqueada de usuário comum | Permitido somente quando a tarefa pertence ao próprio admin |
| Admin tenta alterar tarefa de `superadmin`            | `403 FORBIDDEN`                                             |

## 6. Checklist Final de Aceite

- [x] `pnpm check` aprovado em todo o workspace.
- [x] Testes unitários da matriz RBAC e das políticas ABAC aprovados.
- [x] Smoke HTTP cobre `401` anônimo, `403` de usuário comum e `403` entre recursos privados.
- [x] Mudança de role usa estado atual do banco e hierarquia correta.
- [x] Banimento, desbanimento e exclusão possuem proteção contra autoação no contrato.
- [x] Sessões banidas ou revogadas não permanecem autorizadas.
- [x] UI `/users` esconde ou desativa ações não autorizadas.
- [x] Nenhum dado privado aparece em SSR ou no payload serializado sem autorização no smoke anônimo.
- [x] Tema claro/escuro, mobile e acessibilidade básica conferidos.
- [x] Nenhum secret ou dado sensível está em `src/config/*`.
- [x] READMEs afetados e `plans/README.md` estão atualizados.
- [x] Nenhum commit realizado sem autorização explícita do usuário.
