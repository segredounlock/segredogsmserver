

Plano: rodar lint e reportar violações.

## O que fazer

Em modo default (após aprovação), executar:

```bash
npx eslint . --format=compact 2>&1 | tee /tmp/lint.log
```

Filtrar saída por:
- `import/no-restricted-paths` — violações cross-feature (features importando entre si)
- `shared/` importando de `features/` ou `layout/`

## Análise esperada

Já fizemos a migração de barrels e movemos 2 arquivos para resolver violações conhecidas (`AnimatedIcons` → `shared/`, `PageSkeleton` → `app/`). A última verificação reportou zero violações de `no-restricted-paths`. Esta rodada confirma o estado atual e captura qualquer regressão que tenha entrado depois.

## Entrega

Para cada violação encontrada (se houver):
- Arquivo + linha
- Import problemático
- Correção sugerida (mover para `shared/`, usar barrel, ou inverter dependência)

Se zero violações: confirmo que a arquitetura está limpa e a regra ESLint está ativa protegendo contra regressões futuras.

Sem alterações de código nesta etapa — apenas relatório. Se aparecer violação, abro plano separado para corrigir.

