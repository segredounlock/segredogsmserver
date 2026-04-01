
# Plano: corrigir a detecção do repositório Git no deploy PHP

## Diagnóstico

O problema principal já não parece ser o `REPO_PATH`.

Pelos logs:
- a conexão inicial do repositório deu `exit=0` em clone, sparse-checkout, checkout e `reset --hard`
- depois disso, o webhook ainda falhou com:
  `Repositório não encontrado em: /home/unlo6983/api.segredounlock.com`

Isso indica um falso negativo na checagem atual do repo:
- hoje o sistema usa `is_dir($repoPath . '/.git')`
- isso é frágil para sparse checkout / alguns setups de Git em hospedagem
- se o Git estiver funcional mas `.git` não for detectado exatamente como diretório esperado, o painel/status/webhook tratam como “repo inexistente”

## O que implementar

### 1. Trocar a validação do repo para uma checagem via Git
Atualizar estes arquivos:
- `php-backend/deploy/status.php`
- `php-backend/deploy/webhook.php`
- `php-backend/admin/api.php`
- `php-backend/admin/index.php`

Em vez de depender de:
```php
is_dir($repoPath . '/.git')
```

usar uma verificação real do Git, por exemplo:
```text
git -C <repoPath> rev-parse --is-inside-work-tree
git -C <repoPath> rev-parse --git-dir
```

Assim o sistema passa a reconhecer corretamente o repositório mesmo em cenários onde `.git` não seja detectado do jeito atual.

### 2. Tornar o `connect_repo` mais robusto
No `php-backend/admin/api.php`, ajustar a conexão inicial do repo.

Hoje o fluxo:
- clona em `/tmp`
- copia só o `.git`
- depois faz `reset --hard` no diretório final

Esse fluxo funciona em alguns casos, mas é frágil.

Vou trocar para um bootstrap direto no diretório final:
```text
git init
git remote add/set-url origin
git fetch origin <branch>
git sparse-checkout init --cone
git sparse-checkout set php-backend
git checkout / reset --hard origin/<branch>
```

Isso evita depender de copiar `.git` manualmente e reduz chance de inconsistência no servidor.

### 3. Melhorar logs e status para debug real
Atualizar `php-backend/deploy/status.php` e `php-backend/deploy/webhook.php` para expor/logar:
- `repo_path`
- resultado da checagem Git
- `git_dir`
- branch atual
- mensagem de erro do comando Git quando falhar

Assim, se ainda houver problema, o próximo diagnóstico fica imediato.

### 4. Corrigir a UI do admin para refletir o estado real
No `php-backend/admin/index.php`, o painel hoje também usa a mesma checagem frágil para mostrar se o repo está sincronizado.

Vou alinhar essa lógica com a nova validação Git, para:
- “Sincronizado” aparecer corretamente
- últimos commits e branch funcionarem
- o botão de deploy não depender de um falso “repo não encontrado”

### 5. Ajustar instruções e scripts auxiliares
Atualizar `php-backend/deploy/setup.sh` e comentários/documentação onde ainda houver URL antiga sem `/php-backend`, para evitar configuração errada no futuro.

## Arquivos envolvidos

- `php-backend/admin/api.php`
- `php-backend/admin/index.php`
- `php-backend/deploy/webhook.php`
- `php-backend/deploy/status.php`
- `php-backend/deploy/setup.sh`

## Resultado esperado

Depois dessa correção:
- `status.php` deve retornar `repo_found: true`
- o painel admin deve mostrar o repo como sincronizado
- o deploy manual deve funcionar sem “Repositório git não encontrado”
- o webhook deve conseguir rodar o pull/reset automático normalmente
- o sparse checkout continua puxando só `php-backend/`

## Validação após implementar

1. Abrir:
```text
https://api.segredounlock.com/php-backend/deploy/status.php
```
Esperado:
- `repo_found: true`
- branch preenchida
- commit atual preenchido

2. Testar no painel:
- botão de deploy manual

3. Fazer um push no GitHub:
- confirmar novo `SUCCESS` no log
- confirmar atualização automática no servidor

## Seção técnica

A entrada `SKIP: Push em branch diferente` no log não é o problema principal; isso costuma vir de payload sem `ref` esperado ou teste do webhook.

O problema que precisa ser resolvido é este:
```text
Conectar repo = aparentemente OK
Webhook/status/admin = ainda acham que não existe repo
```

Então a correção certa é:
```text
parar de confiar em ".git é diretório"
e
passar a confiar em "git consegue operar nesse path"
```
