<?php
/**
 * Middleware: Validação de token, CORS e rate limiting
 * 
 * Toda requisição passa por este middleware antes de chegar ao router.
 * 
 * Validações:
 * - Método OPTIONS (CORS preflight)
 * - Content-Type application/json
 * - Header X-Provider-Token com token válido
 * - Rate limiting por IP (opcional)
 */

require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/helpers/Logger.php';

class Middleware
{
    /**
     * Executa todas as validações de segurança
     * 
     * @param string $requestId ID único da requisição
     * @return void Encerra a execução em caso de erro
     */
    public static function validate(string $requestId): void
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
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Método não permitido', 'VALIDATION_ERROR');
            Response::error('Método não permitido. Use POST.', 'VALIDATION_ERROR', 405, $requestId);
        }

        // Content-Type
        $ct = $_SERVER['CONTENT_TYPE'] ?? '';
        if (stripos($ct, 'application/json') === false) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Content-Type inválido', 'VALIDATION_ERROR');
            Response::error('Content-Type deve ser application/json', 'VALIDATION_ERROR', 400, $requestId);
        }

        // Token de autenticação
        $token = $_SERVER['HTTP_X_PROVIDER_TOKEN'] ?? '';
        if (empty($token) || $token !== PROVIDER_TOKEN) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Token inválido ou ausente', 'AUTH_ERROR');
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
    private static function rateLimit(string $requestId): void
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $file = sys_get_temp_dir() . '/rl_' . md5($ip) . '.json';
        $now = time();
        $window = 60; // 1 minuto

        $data = ['count' => 0, 'start' => $now];
        if (file_exists($file)) {
            $raw = file_get_contents($file);
            $data = json_decode($raw, true) ?: $data;
        }

        // Reset window se expirou
        if ($now - ($data['start'] ?? 0) > $window) {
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
     * 
     * @return array Payload decodificado
     */
    public static function getJsonBody(string $requestId): array
    {
        $raw = file_get_contents('php://input');
        if (empty($raw)) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Body vazio', 'VALIDATION_ERROR');
            Response::error('Body JSON é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
        }

        $data = json_decode($raw, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            Logger::error($requestId, $_SERVER['REQUEST_URI'], 'JSON inválido: ' . json_last_error_msg(), 'VALIDATION_ERROR');
            Response::error('JSON inválido: ' . json_last_error_msg(), 'VALIDATION_ERROR', 400, $requestId);
        }

        return $data;
    }
}
