<?php
/**
 * Configuração do Backend Intermediário
 * 
 * Este arquivo contém todas as constantes e configurações.
 * Copie config.example.php para config.php e preencha os valores.
 * 
 * SEGURANÇA: Este arquivo NUNCA deve ser exposto publicamente.
 */

// Token compartilhado entre Edge Functions e este backend
// Deve ser o mesmo valor configurado no secret PROVIDER_BACKEND_TOKEN
$providerToken = getenv('PROVIDER_TOKEN')
    ?: getenv('REDIRECT_PROVIDER_TOKEN')
    ?: ($_SERVER['PROVIDER_TOKEN'] ?? '')
    ?: ($_SERVER['REDIRECT_PROVIDER_TOKEN'] ?? '');
if (!$providerToken) {
    error_log('[SEGREDO] PROVIDER_TOKEN deve ser definido como variável de ambiente.');
}
define('PROVIDER_TOKEN', $providerToken);

// Timeout padrão para chamadas ao fornecedor (segundos)
define('PROVIDER_TIMEOUT', (int)(getenv('PROVIDER_TIMEOUT') ?: 30));

// Caminho para logs (deve ter permissão de escrita)
define('LOG_PATH', getenv('LOG_PATH') ?: __DIR__ . '/../logs');

// Modo debug (nunca true em produção)
define('DEBUG_MODE', filter_var(getenv('DEBUG_MODE') ?: 'false', FILTER_VALIDATE_BOOLEAN));

// Rate limiting: máximo de requests por IP por minuto
define('RATE_LIMIT_PER_MINUTE', (int)(getenv('RATE_LIMIT_PER_MINUTE') ?: 60));

// Origens permitidas (CORS) — '*' para qualquer, ou lista de domínios
define('ALLOWED_ORIGINS', getenv('ALLOWED_ORIGINS') ?: '*');
