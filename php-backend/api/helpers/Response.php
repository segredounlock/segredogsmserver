<?php
/**
 * Helper: Resposta padronizada
 * 
 * Todas as respostas do backend seguem o formato:
 * Sucesso: { success: true, message: string, data: any, request_id: string }
 * Erro:    { success: false, message: string, error_code: string, request_id: string, details: any }
 */
class Response
{
    private static function send(array $body, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        
        $origin = defined('ALLOWED_ORIGINS') ? ALLOWED_ORIGINS : '*';
        header("Access-Control-Allow-Origin: {$origin}");
        header('Access-Control-Allow-Headers: Content-Type, X-Provider-Token, X-Request-ID');
        header('Access-Control-Allow-Methods: POST, OPTIONS');
        
        echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    /**
     * Resposta de sucesso
     */
    public static function success(mixed $data, string $message = 'Operação realizada com sucesso', string $requestId = ''): void
    {
        self::send([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'request_id' => $requestId,
        ], 200);
    }

    /**
     * Resposta de erro
     */
    public static function error(
        string $message,
        string $errorCode = 'SYSTEM_ERROR',
        int $status = 500,
        string $requestId = '',
        mixed $details = null
    ): void {
        $body = [
            'success' => false,
            'message' => $message,
            'error_code' => $errorCode,
            'request_id' => $requestId,
        ];
        if ($details !== null) {
            $body['details'] = $details;
        }
        self::send($body, $status);
    }
}
