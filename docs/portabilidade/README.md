# Segredo GSM Server — Instalação independente

Pacote para rodar o sistema no seu próprio servidor (VPS), sem depender da Lovable.
O sistema atual na Lovable Cloud **continua funcionando** — nada aqui altera o banco de produção.

```text
                 SEGREDO GSM SERVER
        ┌───────────────┴───────────────┐
  Instalador Web                 Instalador SSH
  dominio.com/install            bash install.sh
        └───────────────┬───────────────┘
           Motor único (selfhost/bin/segredo-gsm)
        ┌───────────────┼───────────────┐
     Banco            Arquivos         Serviços
   PostgreSQL         Storage       APIs · Auth · Funções
          BACKUP · RESTAURAÇÃO · ATUALIZAÇÃO
```

## Requisitos do servidor
- Linux com Docker e Docker Compose v2, 2 núcleos, 4 GB RAM, 2 GB livres (recomendado 20 GB+)
- Portas 80 e 443 abertas e o DNS do domínio apontando para o servidor

## Instalar
```bash
git clone https://github.com/segredounlock/segredogsmserver.git segredo-gsm && cd segredo-gsm
bash install.sh
```
Menu: 1 Instalar · 2 Restaurar backup · 3 Atualizar · 4 Configurações · 5 Criar backup ·
6 Saúde · 7 Logs · 8 Reiniciar · 9 Recuperar instalação.

- **Pelo terminal**: opção 1 → 1. Responde domínio, banco, administrador e pronto.
- **Pelo navegador**: opção 1 → 2. O terminal mostra `http://SEU-IP/install?token=...`.
  O token é de uso temporário, guardado só como hash; depois de instalar, `/install` fica bloqueado
  e o instalador nunca cria um segundo administrador.

Comandos diretos: `selfhost/bin/segredo-gsm install|backup|restore|backups|import|schedule|update|config|health|logs|restart|recover`.

## O que sobe (docker compose)
proxy (Caddy, HTTPS automático) · frontend (Nginx) · management (API do instalador/backups) ·
db (PostgreSQL Supabase) · auth · rest · storage · kong · 8 funções do sistema · provider (backend PHP do fornecedor).
Volumes persistentes: `db-data`, `storage-data`, `caddy-data`.
Modo **Supabase externo** também é suportado (escolha no instalador).

## Backup e restauração
- Painel: **Admin → Backup e Restauração** (só na instalação independente).
- Tipos: completo, só banco, só arquivos. Criptografia AES-256 (PBKDF2 600 mil iterações),
  SHA-256 do arquivo e de cada item interno, manifesto com versão e migrações.
- O backup do banco inclui usuários **com os hashes de senha**, IDs, pedidos, saldos, transações e relações —
  ninguém precisa trocar de senha.
- Antes de qualquer restauração é feito um backup de segurança automático. Exige digitar `RESTAURAR`.
- Backup automático: por hora, diário ou semanal, com retenção em dias.
- Arquivos ficam em `selfhost/backups/` (fora do Git).

## Trazendo os dados da Lovable Cloud
1. Na Lovable: **More → Database → Manage → Settings → Export data** (banco completo, com contas).
2. Baixe os arquivos em **More → Storage** (buckets `avatars` e `banners`).
3. No servidor novo, faça uma instalação limpa e importe o dump com `pg_restore`
   no contêiner `db`, depois copie os arquivos para o storage.
4. Teste login, pedidos, saldos e imagens **antes** de apontar o domínio definitivo.

## Atualização
O instalador já sugere `segredounlock/segredogsmserver` para atualizações. No terminal,
pressione Enter para aceitar ou digite `nenhum` para desativar. No assistente Web,
você pode alterar ou apagar o campo. Instalações existentes não são alteradas:
configure o repositório no menu 4 ou no painel.

A conexão Git da Lovable sincroniza o código; ela não publica pacotes de atualização.
O repositório sozinho também não configura login Google/Apple nem o serviço de IA.
Publique releases no GitHub
com o arquivo gerado por `selfhost/bin/build-release.sh` (`.tar.gz` + `.tar.gz.sha256`).
O atualizador confere o SHA-256, faz backup completo, aplica migrações, testa a saúde e
volta tudo automaticamente se algo falhar.

O atualizador atual consulta releases sem autenticação: um repositório privado precisa
de suporte adicional para acesso autenticado antes de permitir atualizações no servidor.

## O que muda fora da Lovable
| Recurso | Na Lovable | Independente |
|---|---|---|
| Login Google/Apple | Intermediado pela Lovable | Supabase próprio — cadastre as credenciais OAuth no `auth` |
| Assistente de IA | Gateway da Lovable | Qualquer serviço compatível com OpenAI: `AI_GATEWAY_URL`, `AI_API_KEY`, `AI_MODEL` |
| E-mails de confirmação | Automático | Configure SMTP no instalador |
| Agendamentos (sincronizar serviços, checar pedidos) | pg_cron | Chame `/functions/v1/cron-jobs` por cron do servidor |

## Segurança
- `selfhost/.env` (chmod 600) guarda os segredos e nunca vai para o Git; o painel nunca exibe valores.
- Rotas de backup/atualização exigem sessão de administrador validada no servidor.
- Logs passam por filtro que oculta chaves.

## Testes
`bash selfhost/tests/engine.test.sh` — configuração, chaves, criptografia, integridade e compatibilidade.
