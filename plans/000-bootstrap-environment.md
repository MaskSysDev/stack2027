# Plano 000 — Bootstrap de Ambiente e Baseline

> **Status:** `Concluído`  
> **App afetado:** `apps/admin` (AdminSys — porta `3002`)  
> **Pacotes afetados:** nenhum (apenas configuração na raiz e no app)  
> **Pré-requisitos:** Docker + Docker Compose instalados; pnpm na versão de `packageManager` (`12.28.0`); acesso ao terminal na raiz do monorepo  
> **Plano seguinte:** [001 — Autenticação, RBAC/ABAC e CRUD de Tasks](./001-admin-auth-rbac-abac-tasks.md)

---

## 1. Objetivo

Preparar a máquina e o contrato de ambiente **antes** de qualquer código de feature, para que o [plano 001](./001-admin-auth-rbac-abac-tasks.md) comece a partir de uma base verificada e não falhe no meio por falta de Docker, variáveis ou baseline quebrado.

Resultado esperado ao final:

1. Toolchain confirmada (pnpm, Node, Docker/Compose) alinhada ao repositório.
2. `apps/admin/.env.schema` e `apps/admin/.env.example` criados com o contrato completo de variáveis, incluindo as credenciais de seed.
3. Docker funcional, porta `5432` livre e contrato do PostgreSQL documentado para o plano 001 materializar.
4. Baseline `pnpm install` + `pnpm check` 5/5 antes da primeira alteração funcional.

## 2. Escopo e Não-Escopo

### Dentro do escopo

- Verificar versões de pnpm, Node e Docker/Compose.
- Criar `.env.schema` (Varlock) e `.env.example` no `apps/admin`, com as variáveis de autenticação, banco e seed.
- Documentar no `apps/admin/README.md` os arquivos de ambiente e o contrato do Docker.
- Garantir que `.env` real e `src/env.ts` gerado fiquem fora do Git.
- Validar Docker com container efêmero e confirmar que a porta `5432` está livre.
- Executar `pnpm install` e `pnpm check` como baseline.

### Fora do escopo (não antecipar)

- Criar `packages/db`, `docker-compose.yml` persistente, schema Drizzle, migrations e seed — pertencem ao plano 001 (Fase 2).
- Adicionar dependências ao `catalog:` ou ativar `varlockVitePlugin` — plano 001 (Fases 1 e 5).
- Fixar versão de Node via `engines`/`.nvmrc` ou configurar CI — fica para o plano 002 (Estratégia de Testes e CI).
- Implementar login, RBAC/ABAC, rotas ou componentes.

## 3. Decisões de Arquitetura e Contratos

### 3.1. Contrato de variáveis (`apps/admin/.env.schema`)

Copiar as diretivas de cabeçalho de `apps-examples/web/.env.schema` (Varlock) e declarar:

| Variável                   | Regra                                 | Obrigatória | Observação                                              |
| -------------------------- | ------------------------------------- | ----------- | ------------------------------------------------------- |
| `NODE_ENV`                 | `enum(development, production, test)` | sim         | público (`@public`)                                     |
| `BETTER_AUTH_SECRET`       | `string(minLength=32)`                | sim         | sensível; nunca vai para `src/config/*`                 |
| `BETTER_AUTH_URL`          | `url`                                 | sim         | `http://localhost:3002` em dev                          |
| `DATABASE_URL`             | `string(minLength=1)`                 | sim         | `postgres://postgres:password@localhost:5432/stack2027` |
| `SEED_SUPERADMIN_EMAIL`    | `string`                              | não         | uso apenas em dev pelo script de seed                   |
| `SEED_SUPERADMIN_PASSWORD` | `string(minLength=8)`                 | não         | uso apenas em dev; nunca commitar valor real            |

- Manter `@generateTsTypes(path=./src/env.ts, ...)` no cabeçalho, como no exemplo, e adicionar `apps/admin/src/env.ts` ao `.gitignore` (arquivo gerado).
- `.env.example` recebe placeholders seguros; o `.env` real fica local e já é ignorado por `.env` no `.gitignore`.

### 3.2. Contrato do PostgreSQL (materializado no plano 001)

| Item        | Valor                                     |
| ----------- | ----------------------------------------- |
| Imagem      | `postgres:18`                             |
| Container   | `stack2027-postgres`                      |
| Database    | `stack2027`                               |
| Usuário     | `postgres`                                |
| Senha       | `password` (apenas desenvolvimento local) |
| Host/porta  | `localhost:5432`                          |
| Volume      | `stack2027_postgres_data`                 |
| Healthcheck | `pg_isready -U postgres`                  |

O `docker-compose.yml` foi antecipado a pedido do usuário durante a execução deste plano para permitir `pnpm db:start` antes do plano 001. Ele existe em `packages/db/` exatamente com o contrato acima (com o volume nomeado de forma explícita) e os scripts `db:start`, `db:stop`, `db:down` e `db:logs` ficam no `package.json` da raiz. O plano 001 (Fase 2) apenas adiciona `package.json`, `drizzle.config.ts`, schema Drizzle e o `.env.schema` do pacote importando `NODE_ENV` e `DATABASE_*` deste schema.

### 3.3. Segurança

- Nenhum secret em `src/config/*` (bundle público do cliente).
- `.env.example` e `.env.schema` não contêm segredo real; `.env` real nunca é commitado.
- `BETTER_AUTH_SECRET` com mínimo de 32 caracteres; `SEED_SUPERADMIN_*` restritas a desenvolvimento.
- O baseline `pnpm check` deve passar antes e depois das mudanças deste plano.

## 4. Plano de Execução por Fases

### Fase 1 — Toolchain

- **Arquivos alvo:** nenhum (apenas verificação).
- **Passos executáveis:**
  1. `pnpm --version` deve responder `12.28.0` (valor de `packageManager` no `package.json` raiz).
  2. `node --version` — registrar a versão usada na execução; o repositório ainda não fixa `engines` nem `.nvmrc`.
  3. `docker --version` e `docker compose version`.
- **Critério de conclusão:** os três comandos respondem e a versão do pnpm confere com `packageManager`.

### Fase 2 — Contrato de ambiente no `apps/admin`

- **Arquivos alvo:**
  - `apps/admin/.env.schema`
  - `apps/admin/.env.example`
  - `apps/admin/README.md`
  - `.gitignore`
- **Passos executáveis:**
  1. Criar `apps/admin/.env.schema` seguindo o cabeçalho de `apps-examples/web/.env.schema` e a tabela da seção 3.1.
  2. Criar `apps/admin/.env.example` com placeholders (`BETTER_AUTH_URL=http://localhost:3002`, `DATABASE_URL=postgres://postgres:password@localhost:5432/stack2027`), sem senha real.
  3. Confirmar que `apps/admin/src/env.ts` (gerado pelo Varlock) e o `.env.local` já são ignorados pelo `apps/admin/.gitignore`; nenhum ajuste no `.gitignore` da raiz foi necessário.
  4. Criar o `.env.local` local a partir do exemplo (`cp apps/admin/.env.example apps/admin/.env.local`) e preencher `BETTER_AUTH_SECRET` com valor aleatório de 32+ caracteres. `.env.local` é o arquivo recomendado pelo Varlock para valores/segredos locais (ignorado pelo Git e com precedência sobre `.env`), por isso `.env` não é criado.
  5. Documentar no `apps/admin/README.md` os arquivos de ambiente, o contrato do PostgreSQL (seção 3.2) e os comandos de verificação.
- **Critério de conclusão:** os quatro arquivos existem, `git check-ignore apps/admin/.env.local apps/admin/src/env.ts` retorna ambos e nenhum segredo real aparece em arquivo rastreado.

### Fase 3 — Docker e porta 5432

- **Arquivos alvo:** `packages/db/docker-compose.yml`, `package.json` (scripts `db:*`).
- **Passos executáveis:**
  1. Confirmar que a porta está livre: `ss -ltn 'sport = :5432'` sem resultado.
  2. Com o Docker Desktop em execução, subir o container: `pnpm db:start`.
  3. Validar: `docker exec stack2027-postgres pg_isready -U postgres` e
     `docker inspect --format '{{.State.Health.Status}}' stack2027-postgres` (esperar `healthy`).
  4. Parar sem apagar dados com `pnpm db:stop`; usar `pnpm db:down` apenas quando quiser remover o container.
- **Critério de conclusão:** `pg_isready` responde `accepting connections` e o healthcheck fica `healthy`. (A execução fica a cargo do usuário, que sobe o Docker Desktop.)

### Fase 4 — Baseline

- **Arquivos alvo:** `pnpm-lock.yaml` (apenas se `pnpm install` atualizar o lockfile; revisar o diff).
- **Passos executáveis:**
  1. `pnpm install` a partir da raiz.
  2. `pnpm check` (Ultracite + `check-types` do workspace).
- **Critério de conclusão:** `pnpm check` 5/5 aprovado antes de iniciar o plano 001.

### Fase 5 — Handoff para o plano 001

- **Arquivos alvo:** `plans/001-admin-auth-rbac-abac-tasks.md` (somente leitura/verificação).
- **Passos executáveis:**
  1. Confirmar que o 001 referencia este plano como pré-requisito e que a Fase 5 dele apenas **revisa** o `.env.schema` criado aqui.
  2. Registrar no resumo de execução a versão de Node usada e quaisquer avisos de Docker.
- **Critério de conclusão:** checklist final abaixo completo e plano 001 pronto para iniciar na Fase 1.

## 5. Checklist de Validação Final

- [x] `pnpm --version` = `12.28.0`, Node e Docker/Compose disponíveis.
- [x] `apps/admin/.env.schema` e `apps/admin/.env.example` criados com as seis variáveis do contrato.
- [x] `apps/admin/README.md` documenta os arquivos de ambiente e o contrato do PostgreSQL.
- [x] `.env.local` real e `apps/admin/src/env.ts` ignorados pelo Git; nenhum secret em arquivo rastreado.
- [x] Docker validado com `pnpm db:start` e healthcheck `healthy`.
- [x] Contrato do PostgreSQL (seção 3.2) conferido com o plano 001.
- [x] `pnpm install` + `pnpm check` 5/5.
- [x] Nenhum commit realizado sem autorização explícita do usuário.
