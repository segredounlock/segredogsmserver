
## Reformulação completa — Gestão de Usuários

### Problemas atuais
1. **Stat cards vazios** — Saldo Total = R$ 0 mesmo com saldo, sem contexto de tendência.
2. **4 inputs de filtro redundantes** (Buscar / Email / Telefone / Nome fazem quase a mesma coisa).
3. **Tabela quebra horizontal no mobile** com scroll lateral.
4. **Coluna Telefone sempre vazia** ocupa espaço.
5. **Sem ações rápidas inline** — precisa abrir o detalhe pra qualquer coisa.
6. **Visual genérico** sem hierarquia entre admin / revendedor / usuário.

---

### Nova estrutura

#### 1. Stat cards melhorados (4 horizontais com cor + ícone)
- 👥 **Total de Usuários** + variação (`+2 este mês`)
- ⭐ **Admins / Revendedores** (split em mini-números)
- 💰 **Saldo Total da Plataforma** (R$ X.XXX,XX correto)
- 📦 **Pedidos Totais** (somatório real)

Estilo dos stats de Pedidos: ícone colorido em fundo translúcido.

#### 2. Busca única + filtros colapsáveis
- 1 input grande que filtra **nome / email / telefone simultaneamente**.
- Botão "Filtros" abre painel com: função, faixa de saldo, data de cadastro.
- "Limpar" só aparece quando há filtro ativo.

#### 3. Cards de usuário (substitui tabela)
```
┌──────────────────────────────────────────────────┐
│ [Avatar] Segredo  ⭐                    R$ 125,50│
│          contacobra3467@gmail.com         12 ped │
│          🛡️ Super Admin · 31/03/2026     [⋯]    │
└──────────────────────────────────────────────────┘
```
- Avatar + nome + selo
- Email em segunda linha
- Badge colorido da função (vermelho admin, âmbar revendedor, cinza user)
- Saldo destacado em verde à direita
- Total de pedidos abaixo
- Menu `⋯`: Ver detalhes · Ajustar saldo · Mudar função · Trocar selo

Desktop (md+): grid 2 colunas. Mobile: 1 coluna.

#### 4. Ordenação simplificada
Dropdown único: **"Ordenar por: Mais recentes / Nome A-Z / Maior saldo / Mais pedidos"** com toggle asc/desc.

#### 5. Paginação limpa
"1 a X de Y resultados" + botões prev/next centralizados, sem o quadrado vermelho gigante.

---

### Mudanças técnicas
- **Arquivo**: `src/components/admin/AdminCustomers.tsx` (único arquivo).
- **Remover**: inputs duplicados, `<Table>`, coluna Telefone.
- **Adicionar**: helper `getOrderCount`, busca unificada, grid responsivo de cards, dropdown de ordenação.
- **Manter intactos**: todas as queries, mutations (changeRole, changeBadge, adjustBalance, updateProfile, uploadAvatar), Dialog de detalhes do usuário, paginação (`ITEMS_PER_PAGE`).

### Fora do escopo
- Não mexer no Dialog de detalhes (já funciona bem).
- Não criar novas tabelas/queries.
- Não adicionar features novas (export CSV, bulk actions) — só reformular visual e UX.

Aprovando, implemento a refatoração completa do layout.
