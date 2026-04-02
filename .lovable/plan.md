

# Plano: Atualizar PROVIDER_TOKEN no .htaccess

## Alteração

**Arquivo:** `php-backend/api/.htaccess` (linha 6)

**De:**
```apache
SetEnv PROVIDER_TOKEN "fd5339ace9967aaa6c88bca2adb21d1dd7e1e104c364c8cfaaa7930f5efea2a4"
```

**Para:**
```apache
SetEnv PROVIDER_TOKEN "a3f7c9e1b2d4f6a8c0e2d4f6a8b0c2e4d6f8a0b2c4e6d8f0a2b4c6e8d0f2a4"
```

## Após a alteração

Fazer `git pull` no servidor PHP para sincronizar o novo token. Depois, testar em `/admin/diagnostics`.

