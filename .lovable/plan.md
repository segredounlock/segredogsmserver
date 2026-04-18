

Plano: adicionar diagrama Mermaid de camadas à documentação.

## O que fazer

1. **Criar `docs/architecture-diagram.mmd`** com o diagrama Mermaid mostrando as camadas e suas dependências permitidas:
   - `app/` (topo) → bootstrap, providers, routes
   - `features/` → 10 domínios (auth, admin, services, orders, wallet, account, support, voice, banners, landing)
   - `layout/` → shells globais
   - `shared/` → UI primitives, hooks, lib, i18n
   - `integrations/` → supabase, lovable
   - Setas indicando direção de dependência permitida (sempre top → down)
   - Indicação visual de que features NÃO se importam entre si (regra ESLint)

2. **Inserir o diagrama em `docs/documentacao-sistema.md`** numa nova seção "🏛️ Camadas de Arquitetura" logo após "📁 Estrutura de Arquivos". O diagrama vai inline em bloco ```` ```mermaid ```` (renderiza no GitHub/preview de markdown) e também referencia o `.mmd` standalone.

3. **Atualizar `mem://index.md`** adicionando linha em Memories apontando para o diagrama como referência.

## Estrutura do diagrama (preview)

```text
┌─────────────────────────────────────┐
│              app/                   │  bootstrap
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│           features/                 │  domínios (isolados entre si)
│  auth · admin · services · orders   │
│  wallet · account · support · voice │
│  banners · landing                  │
└────┬─────────────────┬──────────────┘
     ▼                 ▼
┌─────────┐      ┌──────────────┐
│ layout/ │ ───▶ │   shared/    │  primitivos
└────┬────┘      └──────┬───────┘
     └──────┬───────────┘
            ▼
   ┌──────────────────┐
   │  integrations/   │  supabase, lovable
   └──────────────────┘
```

Regras visuais codificadas no diagrama:
- Setas sólidas = imports permitidos
- Linha tracejada com X = cross-feature proibido (enforced via ESLint `no-restricted-paths`)
- `shared/` não pode importar de `features/` ou `layout/`

## Arquivos afetados

- `docs/architecture-diagram.mmd` (novo)
- `docs/documentacao-sistema.md` (insere seção)
- `mem://index.md` (adiciona referência na lista Memories)

Sem mudanças em código TS/TSX, sem impacto em build.

