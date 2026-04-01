<?php
/**
 * Configuração do Painel Admin
 * 
 * Altere ADMIN_USER e ADMIN_PASS para seus dados.
 * ADMIN_PASS deve ser o hash bcrypt da sua senha.
 * Gere com: php -r "echo password_hash('suasenha', PASSWORD_BCRYPT);"
 */

// Credenciais do admin
define('ADMIN_USER', getenv('ADMIN_USER') ?: 'admin');
// Senha padrão: admin123 (TROQUE IMEDIATAMENTE!)
define('ADMIN_PASS_HASH', getenv('ADMIN_PASS_HASH') ?: password_hash('admin123', PASSWORD_BCRYPT));

// Session
define('SESSION_NAME', 'segredo_admin');
define('SESSION_LIFETIME', 3600); // 1 hora

// Paths
define('DEPLOY_LOG', dirname(__DIR__) . '/deploy/deploy.log');
define('REPO_PATH', getenv('REPO_PATH') ?: dirname(__DIR__, 2));
define('GIT_BIN', '/usr/bin/git');

// GitHub config storage
define('GITHUB_CONFIG_FILE', __DIR__ . '/github_config.json');

// GitHub OAuth App (configure após criar em github.com → Settings → Developer settings → OAuth Apps)
define('GITHUB_CLIENT_ID', getenv('GITHUB_CLIENT_ID') ?: 'Ov23li1y2mZ3qbjVB4mC');
define('GITHUB_CLIENT_SECRET', getenv('GITHUB_CLIENT_SECRET') ?: '79abadaa2620099709c7c4535b572fcb37dff039');
