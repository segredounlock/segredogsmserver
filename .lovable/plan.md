
Plano: corrigir o deploy do painel PHP com detecção real de ambiente e fallback sem Git

## Diagnóstico

O problema agora está bem mais claro:

- o painel registra `git init`, `fetch` e `reset` como `exit=0`
- mas depois `status.php` mostra:
  - `repo_found: false`
  - `git_dir: null`
  - `git_version: ""`
  - não existe `.git` em `/home/unlo6983/api.segredounlock.com`

Isso indica forte chance de **`exec`/`shell_exec` estarem bloqueados no PHP da hospedagem**, ou o PHP não conseguir usar o binário `git`.  
Além disso, o código atual pode dar **falso sucesso**, porque em vários pontos o `$exitCode` começa em `0`; se `exec()` falhar por bloqueio, o log pode continuar mostrando sucesso.

## O que vou implementar

### 1. Criar um runner único de comandos Git
Em `php-backend/admin/helpers.php`:

- detectar capacidade real do servidor:
  - `function_exists('exec')`
  - `function_exists('shell_exec')`
  - `ini_get('disable_functions')`
  - existência/leitura do binário Git
- criar helpers como:
  - `canRunShellCommands()`
  - `runCommand($cmd)`
  - `getGitEnvironmentDiagnostics()`
- nunca assumir sucesso sem validar saída e pós-condição

### 2. Parar os falsos “SUCCESS”
Atualizar:
- `php-backend/admin/api.php`
- `php-backend/deploy/webhook.php`
- `php-backend/deploy/status.php`

Para que:

- `connect_repo` só marque sucesso se:
  - o comando rodou de verdade
  - e o repo ficou válido depois (`rev-parse` OK)
- `deploy` e `webhook` falhem com mensagem clara, por exemplo:
  - “exec está desabilitado no servidor”
  - “git não está disponível para o PHP”
- `status.php` mostre diagnóstico real do ambiente

### 3. Melhorar o diagnóstico no painel/admin
Expandir `git_diag` e a tela admin para mostrar:

- `exec_available`
- `shell_exec_available`
- `disabled_functions`
- `git_bin`
- `git_version`
- `repo_path`
- `repo_mode` (`git` ou `zip`)
- erro exato da última tentativa

Assim você deixa de ficar preso em erro silencioso.

### 4. Implementar fallback sem Git
Como sua hospedagem pode não permitir Git via PHP, vou adicionar um modo alternativo de deploy:

```text
GitHub webhook/admin
→ baixa ZIP autenticado do repositório
→ extrai apenas php-backend/
→ substitui os arquivos no servidor
→ registra commit e logs
```

Esse modo:

- não depende de `git`, `exec` ou sparse checkout
- mantém no servidor apenas `php-backend/`
- continua funcionando com webhook e botão de deploy manual

### 5. Manter suporte a Git quando o servidor permitir
Se o ambiente suportar Git de verdade, o fluxo atual continua como modo preferencial:

```text
git fetch
git sparse-checkout set php-backend
git reset --hard origin/main
```

Ou seja, vou deixar o sistema em **modo duplo**:

- `git` quando disponível
- `zip deploy` quando Git estiver bloqueado

## Ajustes de segurança necessários

Também há dois problemas de segurança que precisam entrar junto:

- `php-backend/admin/config.php` está com `GITHUB_CLIENT_SECRET` hardcoded
- os logs podem expor token no `repo_url`

Vou incluir no plano:

- remover fallback hardcoded do client secret
- mascarar tokens nos logs
- recomendar rotação imediata do:
  - OAuth Client Secret
  - token GitHub já exposto nas mensagens/logs

## Arquivos envolvidos

- `php-backend/admin/helpers.php`
- `php-backend/admin/api.php`
- `php-backend/admin/index.php`
- `php-backend/admin/config.php`
- `php-backend/deploy/webhook.php`
- `php-backend/deploy/status.php`

## Resultado esperado

Depois disso:

- o painel não vai mais dizer “sucesso” quando nada foi criado
- o diagnóstico vai mostrar exatamente se o problema é bloqueio de `exec`/`git`
- o deploy automático volta a funcionar mesmo em hospedagem restrita
- no servidor continuará ficando só a pasta `php-backend/`

## Seção técnica

O ponto-chave é este:

```text
Logs atuais:
git init → exit=0
fetch → exit=0
reset → exit=0

Estado real:
.git não existe
git_version vazio
rev-parse falha
```

Isso é típico de execução bloqueada ou não confiável.

Então a correção não é insistir mais no mesmo fluxo Git, e sim:

```text
1. validar capacidade real do ambiente
2. impedir falso positivo
3. usar fallback por ZIP quando Git não puder rodar
```
