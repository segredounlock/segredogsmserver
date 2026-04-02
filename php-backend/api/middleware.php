<?php
/**
 * Middleware: Validação de token, CORS e rate limiting
 * Compatível com PHP 7.3+
 */

require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/helpers/Logger.php';

class Middleware
{
    /**
     * Gera uma fingerprint curta e segura para logs
     */
    private static function fingerprint($value)
    {
        if (!is_string($value) || $value === '') {
            return null;
        }

        return substr(hash('sha256', $value), 0, 12);
    }

    /**
     * Gera um preview seguro do conteúdo para diagnóstico
     */
    private static function preview($value, $limit = 160)
    {
        if (!is_string($value) || $value === '') {
            return null;
        }

        $normalized = preg_replace('/\s+/', ' ', $value);
        return substr($normalized, 0, $limit);
    }

    /**
     * Executa todas as validações de segurança
     */
    public static function validate($requestId)
    {
        // CORS preflight
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            $origin = defined('ALLOWED_ORIGINS') ? ALLOWED_ORIGINS : '*';
            header("Access-Control-Allow-Origin: {$origin}");
            header('Access-Control-Allow-Headers: Content-Type, X-Provider-Token, X-Request-ID');
            header('Access-Control-Allow-Methods: POST, OPTIONS');
            header('Access-Control-Max-Age: 86400');
            http_response_code(204);
            exit;
        }

        // Apenas POST
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Método não permitido', 'VALIDATION_ERROR', [
                'method' => $_SERVER['REQUEST_METHOD'],
                'remote_addr' => $_SERVER['REMOTE_ADDR'] ?? null,
                'content_type' => $_SERVER['CONTENT_TYPE'] ?? null,
            ]);
            Response::error('Método não permitido. Use POST.', 'VALIDATION_ERROR', 405, $requestId);
        }

        // Content-Type
        $ct = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
        if (stripos($ct, 'application/json') === false) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Content-Type inválido', 'VALIDATION_ERROR', [
                'content_type' => $ct,
                'method' => $_SERVER['REQUEST_METHOD'] ?? null,
                'remote_addr' => $_SERVER['REMOTE_ADDR'] ?? null,
            ]);
            Response::error('Content-Type deve ser application/json', 'VALIDATION_ERROR', 400, $requestId);
        }

        // Token de autenticação
        $token = isset($_SERVER['HTTP_X_PROVIDER_TOKEN']) ? $_SERVER['HTTP_X_PROVIDER_TOKEN'] : '';
        $expectedToken = defined('PROVIDER_TOKEN') ? PROVIDER_TOKEN : '';
        if (empty($token) || $token !== $expectedToken) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Token inválido ou ausente', 'AUTH_ERROR', [
                'remote_addr' => $_SERVER['REMOTE_ADDR'] ?? null,
                'has_header_token' => !empty($token),
                'received_token_length' => strlen($token),
                'received_token_fingerprint' => self::fingerprint($token),
                'expected_token_configured' => !empty($expectedToken),
                'expected_token_length' => strlen($expectedToken),
                'expected_token_fingerprint' => self::fingerprint($expectedToken),
                'env_provider_token_present' => (getenv('PROVIDER_TOKEN') !== false && getenv('PROVIDER_TOKEN') !== ''),
                'env_redirect_provider_token_present' => (getenv('REDIRECT_PROVIDER_TOKEN') !== false && getenv('REDIRECT_PROVIDER_TOKEN') !== ''),
                'server_provider_token_present' => !empty($_SERVER['PROVIDER_TOKEN']),
                'server_redirect_provider_token_present' => !empty($_SERVER['REDIRECT_PROVIDER_TOKEN']),
                'request_id_header' => $_SERVER['HTTP_X_REQUEST_ID'] ?? null,
            ]);
            Response::error('Não autorizado', 'AUTH_ERROR', 401, $requestId);
        }

        // Rate limiting simples por IP (baseado em arquivo)
        if (defined('RATE_LIMIT_PER_MINUTE') && RATE_LIMIT_PER_MINUTE > 0) {
            self::rateLimit($requestId);
        }
    }

    /**
     * Rate limiting simples por IP usando arquivo temporário
     */
    private static function rateLimit($requestId)
    {
        $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
        $file = sys_get_temp_dir() . '/rl_' . md5($ip) . '.json';
        $now = time();
        $window = 60;

        $data = ['count' => 0, 'start' => $now];
        if (file_exists($file)) {
            $raw = file_get_contents($file);
            $data = json_decode($raw, true) ?: $data;
        }

        if ($now - (isset($data['start']) ? $data['start'] : 0) > $window) {
            $data = ['count' => 0, 'start' => $now];
        }

        $data['count']++;
        file_put_contents($file, json_encode($data), LOCK_EX);

        if ($data['count'] > RATE_LIMIT_PER_MINUTE) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], "Rate limit excedido: IP {$ip}", 'RATE_LIMIT');
            Response::error('Muitas requisições. Tente novamente em 1 minuto.', 'RATE_LIMIT', 429, $requestId);
        }
    }

    /**
     * Lê e valida o body JSON da requisição
     */
    public static function getJsonBody($requestId)
    {
        $raw = file_get_contents('php://input');
        if (empty($raw)) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Body vazio', 'VALIDATION_ERROR', [
                'content_length' => $_SERVER['CONTENT_LENGTH'] ?? null,
                'content_type' => $_SERVER['CONTENT_TYPE'] ?? null,
            ]);
            Response::error('Body JSON é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
        }

        $data = json_decode($raw, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'JSON inválido: ' . json_last_error_msg(), 'VALIDATION_ERROR', [
                'content_length' => strlen($raw),
                'body_preview' => self::preview($raw),
            ]);
            Response::error('JSON inválido: ' . json_last_error_msg(), 'VALIDATION_ERROR', 400, $requestId);
        }

        return $data;
    }
}
