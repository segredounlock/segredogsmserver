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

## Publicar a primeira versão no GitHub
A automação **Publicar pacote independente** gera e publica `1.0.0` com os dois anexos:
`segredo-gsm-1.0.0.tar.gz` e `segredo-gsm-1.0.0.tar.gz.sha256`.
Ela inicia quando este arquivo de automação ou `selfhost/VERSION` chega à branch `main`.
Após a sincronização, acompanhe **GitHub → Actions → Publicar pacote independente**.
Também pode executar manualmente por **Run workflow**. Depois confira **Releases → 1.0.0**.
Se o GitHub pedir, habilite Actions para esse repositório; a execução usa a credencial
temporária do próprio GitHub com permissão de escrita de conteúdo, sem chave pessoal.
Uma versão existente não é sobrescrita: altere `selfhost/VERSION` antes da próxima publicação.
As instruções da primeira versão estão em [versao-1.0.0.md](versao-1.0.0.md).

## Repositório privado: acesso no servidor
O repositório `segredounlock/segredogsmserver` foi verificado como **privado**.
Não precisa torná-lo público. Para baixar os anexos manualmente, entre no GitHub
com uma conta que tenha acesso ao repositório.

Para atualizações automáticas, na sua conta GitHub:
1. Abra **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Gere um token com validade definida e o proprietário `segredounlock`.
3. Em **Repository access**, selecione apenas `segredogsmserver`.
4. Em **Repository permissions**, conceda **Contents: Read-only**. Não precisa de escrita.
5. No terminal do servidor, execute `bash install.sh`, escolha **4 (Configurações)**
   e depois **6 (Acesso privado ao GitHub)**. Digite o token no campo oculto.

A chave fica em `selfhost/.env` com permissão 600, no campo `UPDATE_GITHUB_TOKEN`.
O motor lê esse arquivo diretamente; não precisa reiniciar os serviços para atualizar a chave.
O token nunca deve ser colocado na URL, no Git, no chat ou nos anexos publicados.
Para remover o acesso, repita o menu 4 → 6 e deixe o campo vazio.
Para testar a consulta sem instalar nada: `selfhost/bin/segredo-gsm update --check`.
Se der 401/404, confira acesso, validade do token e existência de uma versão publicada.
Para clonar um repositório privado na instalação inicial, use uma chave SSH autorizada
ou o GitHub CLI autenticado; não coloque o token no comando `git clone`.

Referências: [tokens pessoais](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
e [download de anexos e permissão de leitura](https://docs.github.com/en/rest/releases/assets).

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
`bash selfhost/tests/github.test.sh` — acesso privado, download de anexos, bloqueio de caminhos
inválidos e seleção exata do pacote, com simulação local sem credenciais reais.
