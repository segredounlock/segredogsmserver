

# Plano: Mostrar `repo_found: true` quando deploy ZIP está configurado

## Correção

### `php-backend/deploy/status.php` (linhas 50-58)

Após carregar o `github_config.json`, verificar se o modo é ZIP, o repositório está configurado, e o último log contém sucesso. Se sim, setar `repo_found = true` e extrair o commit do log.

```php
$info['repo_found'] = $diag['is_git_repo'];

// Config salvo
$ghConfigFile = dirname(__DIR__) . '/admin/github_config.json';
if (file_exists($ghConfigFile)) {
    $ghConfig = json_decode(file_get_contents($ghConfigFile), true) ?: [];
    $info['deploy_mode'] = $ghConfig['deploy_mode'] ?? $diag['deploy_mode'];
    $info['repo_configured'] = !empty($ghConfig['repo_url']);
    
    // ZIP deploy: considerar repo_found=true se configurado e último deploy teve sucesso
    if (!$info['repo_found'] && $info['deploy_mode'] === 'zip' && !empty($ghConfig['repo_url'])) {
        // Verificar nos logs se houve deploy ZIP bem-sucedido
        if (file_exists(LOG_FILE)) {
            $logContent = file_get_contents(LOG_FILE);
            if (strpos($logContent, 'ZIP-DEPLOY SUCCESS') !== false || strpos($logContent, 'conectado com sucesso') !== false) {
                $info['repo_found'] = true;
                $info['git_dir'] = 'N/A (ZIP mode)';
                $info['current_branch'] = $ghConfig['branch'] ?? 'main';
                // Extrair commit do log
                if (preg_match('/Commit:\s*([a-f0-9]+)/', $logContent, $m)) {
                    $info['current_commit'] = $m[1] . ' (via ZIP)';
                }
            }
        }
    }
}
```

## Resultado
Quando o deploy ZIP está configurado e funcionou, o status mostrará `repo_found: true` com commit e branch extraídos da configuração/logs.

