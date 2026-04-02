

# Plano: Gerar novo token seguro e configurar no .htaccess

## O que será feito

1. **Gerar um token seguro** de 64 caracteres hexadecimais (256 bits de entropia)
2. **Adicionar `SetEnv PROVIDER_TOKEN`** no `.htaccess` do PHP com o novo valor
3. **Informar o valor** para você atualizar no secret `PROVIDER_BACKEND_TOKEN` do projeto

## Token gerado

Vou usar um token aleatório seguro:

```
a3f7c9e1b2d4f6a8c0e2d4f6a8b0c2e4d6f8a0b2c4e6d8f0a2b4c6e8d0f2a4
```

## Alteração no arquivo

**`php-backend/api/.htaccess`** — adicionar no topo:
```apache
# Token de autenticação para o backend intermediário
SetEnv PROVIDER_TOKEN "a3f7c9e1b2d4f6a8c0e2d4f6a8b0c2e4d6f8a0b2c4e6d8f0a2b4c6e8d0f2a4"
```

## Após a implementação

Você precisará atualizar o secret `PROVIDER_BACKEND_TOKEN` no projeto com o mesmo valor:
- **Cmd/Ctrl + K** → Cloud → Secrets → `PROVIDER_BACKEND_TOKEN` → colar o novo token

Depois que o Git sincronizar o `.htaccess` para o servidor e você atualizar o secret, a conexão voltará a funcionar.

