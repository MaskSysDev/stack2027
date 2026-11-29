# `@stack2027/config`

Pacote interno com presets compartilhados de configuração para todos os apps e pacotes do monorepo `stack2027`.

---

## Presets Disponíveis

Os exports estão declarados em [package.json](./package.json):

- **`@stack2027/config/tsconfig.base.json`** ([tsconfig.base.json](./tsconfig.base.json)) — configuração base estrita (`strict`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `moduleResolution: "bundler"`).
- **`@stack2027/config/tsconfig.react.json`** ([tsconfig.react.json](./tsconfig.react.json)) — estende a base adicionando `jsx: "react-jsx"`, `lib` de DOM, `types: ["vite/client"]` e `noEmit`. Indicado para apps e pacotes React/Vite.
- **`@stack2027/config/tsconfig.node.json`** ([tsconfig.node.json](./tsconfig.node.json)) — estende a base mantendo foco em ambiente Node (`lib: ["ESNext"]`, `types: ["node"]`, `noEmit`). Indicado para pacotes de servidor, banco e API.

---

## Como Usar em um Workspace

1. Adicione `@stack2027/config` nas `devDependencies` do `package.json`:

```json
{
  "devDependencies": {
    "@stack2027/config": "workspace:*"
  }
}
```

2. Estenda o preset adequado no `tsconfig.json` do pacote ou app:

```json
{
  "extends": "@stack2027/config/tsconfig.react.json"
}
```

---

## Escopo do Pacote

Este pacote deve conter **apenas arquivos de configuração e presets de ferramentas**. Utilitários de runtime, schemas ou lógica de aplicação não pertencem a `@stack2027/config`.
