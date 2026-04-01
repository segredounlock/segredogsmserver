<?php
/**
 * Helper: Logs estruturados em JSON
 * 
 * Registra logs em arquivo JSON com informações completas:
 * - timestamp, request_id, action, endpoint
 * - payload de entrada e saída
 * - tempo de resposta
 * - erros e categorias
 */
class Logger
{
    private static function ensureDir(): void
    {
        $path = defined('LOG_PATH') ? LOG_PATH : __DIR__ . '/../../logs';
        if (!is_dir($path)) {
            mkdir($path, 0755, true);
        }
    }

    /**
     * Registra um log estruturado
     */
    public static function log(array $data): void
    {
        self::ensureDir();
        $path = defined('LOG_PATH') ? LOG_PATH : __DIR__ . '/../../logs';
        
        $entry = array_merge([
            'timestamp' => date('c'),
            'request_id' => $data['request_id'] ?? '',
        ], $data);

        $file = $path . '/provider_' . date('Y-m-d') . '.log';
        file_put_contents($file, json_encode($entry, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
    }

    /**
     * Log de requisição recebida
     */
    public static function request(string $requestId, string $endpoint, array $payload): void
    {
        self::log([
            'request_id' => $requestId,
            'level' => 'INFO',
            'type' => 'REQUEST',
            'endpoint' => $endpoint,
            'payload' => $payload,
        ]);
    }

    /**
     * Log de resposta enviada
     */
    public static function response(string $requestId, string $endpoint, mixed $response, int $elapsedMs, string $status = 'SUCCESS'): void
    {
        self::log([
            'request_id' => $requestId,
            'level' => $status === 'SUCCESS' ? 'INFO' : 'ERROR',
            'type' => 'RESPONSE',
            'endpoint' => $endpoint,
            'response' => $response,
            'elapsed_ms' => $elapsedMs,
            'status' => $status,
        ]);
    }

    /**
     * Log de erro
     */
    public static function error(string $requestId, string $endpoint, string $message, string $category = 'SYSTEM_ERROR', ?array $context = null): void
    {
        self::log([
            'request_id' => $requestId,
            'level' => 'ERROR',
            'type' => 'ERROR',
            'endpoint' => $endpoint,
            'error_message' => $message,
            'error_category' => $category,
            'context' => $context,
        ]);
    }

    /**
     * Log de chamada ao fornecedor
     */
    public static function providerCall(string $requestId, string $action, array $sentPayload, mixed $providerResponse, int $elapsedMs, string $status = 'SUCCESS'): void
    {
        self::log([
            'request_id' => $requestId,
            'level' => $status === 'SUCCESS' ? 'INFO' : 'ERROR',
            'type' => 'PROVIDER_CALL',
            'action' => $action,
            'sent_payload' => $sentPayload,
            'provider_response' => $providerResponse,
            'elapsed_ms' => $elapsedMs,
            'status' => $status,
        ]);
    }
}
