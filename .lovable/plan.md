

# Plano: Botão "Conectar GitHub" com OAuth no Painel Admin PHP

## Como funciona

Sim, é possível! O GitHub oferece **OAuth Apps** — você clica num botão, o GitHub abre uma tela pedindo autorização, e ao aprovar, o seu servidor recebe um **access token** automático. Sem precisar copiar/colar tokens manualmente.

## Fluxo

```text
[Admin Panel]  →  clica "Conectar GitHub"
       ↓
[GitHub.com]   →  tela de autorização ("Permitir acesso?")
       ↓
[Callback URL] →  GitHub retorna um código para seu servidor
       ↓
[Seu servidor] →  troca o código por um access token
       ↓
[Salva token]  →  usa para git clone/pull automático
```

## Pré-requisito (você faz uma vez)

1. Ir em **github.com → Settings → Developer settings → OAuth Apps → New OAuth App**
2. Preencher:
   - **Application name**: `Segredo Unlock Admin`
   - **Homepage URL**: `https://api.segredounlock.com`
   - **Callback URL**: `https://api.segredounlock.com/php-backend/admin/api.php?action=github_callback`
3. Copiar o **Client ID** e **Client Secret** gerados

## O que será criado/alterado

### 1. `php-backend/admin/config.php`
- Adicionar constantes `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` (via `getenv` ou direto)

### 2. `php-backend/admin/api.php`
- Nova ação `github_auth` — redireciona para a tela de autorização do GitHub
- Nova ação `github_callback` — recebe o código, troca pelo token, salva em `github_config.json`
- Atualizar `connect_repo` para usar o token OAuth salvo automaticamente

### 3. `php-backend/admin/index.php` (página GitHub)
- Substituir o campo manual de token por um **botão "🔗 Conectar com GitHub"**
- Mostrar status: **Conectado como @usuario** ou **Desconectado**
- Listar repositórios do usuário para selecionar (via API do GitHub)
- Botão "Desconectar" para revogar

### 4. Nova ação `github_repos` em `api.php`
- Usa o token OAuth para listar os repositórios do usuário (`GET /user/repos`)
- Retorna lista para o admin selecionar qual repo sincronizar

## Resultado final

- Botão **"Conectar com GitHub"** no painel
- GitHub pede autorização na tela oficial
- Token salvo automaticamente no servidor
- Lista de repos aparece para escolher
- Clone/sync usa o token OAuth (sem copiar nada manualmente)

## Seção técnica

- GitHub OAuth: `https://github.com/login/oauth/authorize?client_id=XXX&scope=repo&redirect_uri=YYY`
- Troca de código por token: `POST https://github.com/login/oauth/access_token`
- Listar repos: `GET https://api.github.com/user/repos` com header `Authorization: Bearer TOKEN`
- Escopo necessário: `repo` (acesso completo a repos privados)

