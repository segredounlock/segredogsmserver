<?php
/**
 * Configuração do Painel Admin
 * 
 * Altere ADMIN_USER e ADMIN_PASS para seus dados.
 * ADMIN_PASS deve ser o hash bcrypt da sua senha.
 * Gere com: php -r "echo password_hash('suasenha', PASSWORD_BCRYPT);"
 */

// Credenciais do admin (obrigatório via variável de ambiente)
$adminUser = getenv('ADMIN_USER')
    ?: getenv('REDIRECT_ADMIN_USER')
    ?: ($_SERVER['ADMIN_USER'] ?? '')
    ?: ($_SERVER['REDIRECT_ADMIN_USER'] ?? '');
$adminPassHash = getenv('ADMIN_PASS_HASH')
    ?: getenv('REDIRECT_ADMIN_PASS_HASH')
    ?: ($_SERVER['ADMIN_PASS_HASH'] ?? '')
    ?: ($_SERVER['REDIRECT_ADMIN_PASS_HASH'] ?? '');
if (!$adminUser || !$adminPassHash) {
    error_log('[SEGREDO] ADMIN_USER e ADMIN_PASS_HASH devem ser definidos como variáveis de ambiente.');
}
define('ADMIN_USER', $adminUser);
define('ADMIN_PASS_HASH', $adminPassHash);

// Session
define('SESSION_NAME', 'segredo_admin');
define('SESSION_LIFETIME', 3600); // 1 hora

// Paths
define('DEPLOY_LOG', dirname(__DIR__) . '/deploy/deploy.log');
if (!defined('REPO_PATH')) define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
if (!defined('GIT_BIN'))   define('GIT_BIN', '/usr/bin/git');

// GitHub config storage
define('GITHUB_CONFIG_FILE', __DIR__ . '/github_config.json');

// GitHub OAuth App (obrigatório via variável de ambiente)
$ghClientId = getenv('GITHUB_CLIENT_ID')
    ?: getenv('REDIRECT_GITHUB_CLIENT_ID')
    ?: ($_SERVER['GITHUB_CLIENT_ID'] ?? '')
    ?: ($_SERVER['REDIRECT_GITHUB_CLIENT_ID'] ?? '');
$ghClientSecret = getenv('GITHUB_CLIENT_SECRET')
    ?: getenv('REDIRECT_GITHUB_CLIENT_SECRET')
    ?: ($_SERVER['GITHUB_CLIENT_SECRET'] ?? '')
    ?: ($_SERVER['REDIRECT_GITHUB_CLIENT_SECRET'] ?? '');
if (!$ghClientId || !$ghClientSecret) {
    error_log('[SEGREDO] GITHUB_CLIENT_ID e GITHUB_CLIENT_SECRET devem ser definidos como variáveis de ambiente.');
}
define('GITHUB_CLIENT_ID', $ghClientId);
define('GITHUB_CLIENT_SECRET', $ghClientSecret);
