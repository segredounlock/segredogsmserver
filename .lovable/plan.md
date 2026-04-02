

# Plano: Filtrar serviços `placefileorder` (file) na categoria Servidor

## Situação Atual

- A API DhruFusion retorna dois tipos de serviços: `imeiservicelist` (IMEI) e `fileservicelist` (File/Servidor)
- No sync, serviços file são salvos com `service_type: 'file'` no `cached_services`
- Na página Services.tsx, já existe a tab **Servidor** que mostra `service_type === 'file'`
- O PlaceOrder.tsx recebe o `type` via query param e já diferencia IMEI vs file (mostra upload de arquivo para file)

## Problema

Os serviços `file` (que usam `placefileorder`) já aparecem na tab Servidor, mas:
1. As tabs **Remoto** e **Aluguel** ficam sempre vazias (não existem esses tipos no sync)
2. Não há distinção clara para o usuário de que serviços Servidor exigem upload de arquivo

## Alterações Propostas

### 1. Remover tabs vazias (Remoto/Aluguel) da página Services
- Simplificar para apenas **IMEI** e **Servidor** (as duas categorias reais da API)
- Manter a estrutura preparada para adicionar novas tabs quando houver dados

### 2. Adicionar badge visual "Upload" nos serviços Servidor
- Indicar claramente que serviços da tab Servidor requerem envio de arquivo
- Mostrar ícone de upload ao lado do nome do serviço

### 3. Garantir que PlaceOrder diferencia corretamente
- Quando `type=file`, mostrar o formulário de upload (já funciona)
- Adicionar label "Serviço de Servidor" no review do pedido

## Arquivos Modificados

| Arquivo | Alteração |
|---------|-----------|
| `src/pages/Services.tsx` | Remover tabs Remoto/Aluguel vazias, adicionar badge "Upload" em serviços file |
| `src/pages/PlaceOrder.tsx` | Label "Servidor" no step de review |

