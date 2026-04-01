<?php
/**
 * Router Principal — Backend Intermediário
 * Compatível com PHP 7.3+
 * 
 * Endpoints:
 *   POST /api/provider/account-info
 *   POST /api/provider/get-services
 *   POST /api/provider/get-service-details
 *   POST /api/provider/get-models
 *   POST /api/provider/get-providers
 *   POST /api/provider/get-mep
 *   POST /api/provider/create-order
 *   POST /api/provider/check-status
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/middleware.php';
require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/helpers/Logger.php';
require_once __DIR__ . '/providers/DhruFusionAdapter.php';

// Gera request_id único
$requestId = isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : bin2hex(random_bytes(16));

// Middleware: valida token, method, content-type, rate limit
Middleware::validate($requestId);

// Parse body
$body = Middleware::getJsonBody($requestId);

// Extrai credenciais do fornecedor (enviadas pela Edge Function)
$apiUrl = isset($body['api_url']) ? $body['api_url'] : '';
$username = isset($body['username']) ? $body['username'] : '';
$apiKey = isset($body['api_key']) ? $body['api_key'] : '';

if (empty($apiUrl) || empty($username) || empty($apiKey)) {
    Logger::error($requestId, $_SERVER['REQUEST_URI'], 'Credenciais do fornecedor ausentes', 'VALIDATION_ERROR');
    Response::error('Credenciais do fornecedor são obrigatórias (api_url, username, api_key)', 'VALIDATION_ERROR', 400, $requestId);
}

// Cria adapter do fornecedor
$provider = new DhruFusionAdapter($apiUrl, $username, $apiKey);

// Router baseado no PATH_INFO ou REQUEST_URI
$uri = isset($_SERVER['PATH_INFO']) ? $_SERVER['PATH_INFO'] : '';
if (empty($uri)) {
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $uri = preg_replace('#^.*/api/provider#', '', $uri);
}
$uri = preg_replace('#^/api/provider#', '', $uri);
$uri = '/' . ltrim($uri, '/');

Logger::request($requestId, $uri, array_diff_key($body, array_flip(['api_key', 'username'])));

$startTime = microtime(true);

try {
    switch ($uri) {
        case '/account-info':
            $data = $provider->accountInfo();
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'Informações da conta obtidas', $requestId);
            break;

        case '/get-services':
            $action = isset($body['action']) ? $body['action'] : 'imeiservicelist';
            $data = $provider->getServices($action);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'Serviços obtidos', $requestId);
            break;

        case '/get-service-details':
            $serviceId = isset($body['service_id']) ? $body['service_id'] : (isset($body['serviceId']) ? $body['serviceId'] : '');
            if (empty($serviceId)) {
                Response::error('service_id é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
            }
            $data = $provider->getServiceDetails($serviceId);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'Detalhes do serviço obtidos', $requestId);
            break;

        case '/get-models':
            $serviceId = isset($body['service_id']) ? $body['service_id'] : (isset($body['serviceId']) ? $body['serviceId'] : '');
            if (empty($serviceId)) {
                Response::error('service_id é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
            }
            $data = $provider->getModels($serviceId);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'Modelos obtidos', $requestId);
            break;

        case '/get-providers':
            $serviceId = isset($body['service_id']) ? $body['service_id'] : (isset($body['serviceId']) ? $body['serviceId'] : '');
            if (empty($serviceId)) {
                Response::error('service_id é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
            }
            $data = $provider->getProviders($serviceId);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'Provedores obtidos', $requestId);
            break;

        case '/get-mep':
            $data = $provider->getMep();
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, ['keys' => array_keys($data)], $elapsed);
            Response::success($data, 'MEP obtidos', $requestId);
            break;

        case '/create-order':
            $orderParams = isset($body['order_params']) ? $body['order_params'] : [];
            if (empty($orderParams)) {
                Response::error('order_params é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
            }
            $data = $provider->createOrder($orderParams);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, $data, $elapsed);
            Response::success($data, 'Pedido criado', $requestId);
            break;

        case '/check-status':
            $orderId = isset($body['order_id']) ? $body['order_id'] : (isset($body['orderId']) ? $body['orderId'] : '');
            $orderType = isset($body['order_type']) ? $body['order_type'] : (isset($body['orderType']) ? $body['orderType'] : 'imei');
            if (empty($orderId)) {
                Response::error('order_id é obrigatório', 'VALIDATION_ERROR', 400, $requestId);
            }
            $data = $provider->checkStatus($orderId, $orderType);
            $elapsed = (int)((microtime(true) - $startTime) * 1000);
            Logger::response($requestId, $uri, $data, $elapsed);
            Response::success($data, 'Status do pedido obtido', $requestId);
            break;

        default:
            Logger::error($requestId, $uri, 'Endpoint não encontrado', 'VALIDATION_ERROR');
            Response::error("Endpoint não encontrado: {$uri}", 'VALIDATION_ERROR', 404, $requestId);
    }
} catch (\RuntimeException $e) {
    $elapsed = (int)((microtime(true) - $startTime) * 1000);
    $parts = explode('|', $e->getMessage(), 2);
    $msg = $parts[0];
    $category = isset($parts[1]) ? $parts[1] : 'PROVIDER_ERROR';
    
    if ($category === 'VALIDATION_ERROR') {
        $status = 400;
    } elseif ($category === 'AUTH_ERROR') {
        $status = 401;
    } elseif ($category === 'TIMEOUT_ERROR') {
        $status = 504;
    } elseif ($category === 'PROVIDER_IP_ERROR' || $category === 'PROVIDER_ERROR' || $category === 'PROVIDER_PARSE_ERROR') {
        $status = 502;
    } else {
        $status = 500;
    }

    Logger::error($requestId, $uri, $msg, $category);
    Response::error($msg, $category, $status, $requestId, [
        'elapsed_ms' => $elapsed,
        'ip_issue' => $category === 'PROVIDER_IP_ERROR',
    ]);
} catch (\Throwable $e) {
    $elapsed = (int)((microtime(true) - $startTime) * 1000);
    $msg = defined('DEBUG_MODE') && DEBUG_MODE ? $e->getMessage() : 'Erro interno do servidor';
    Logger::error($requestId, $uri, $e->getMessage(), 'SYSTEM_ERROR');
    Response::error($msg, 'SYSTEM_ERROR', 500, $requestId);
}
