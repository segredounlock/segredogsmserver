<?php
/**
 * Adapter: DhruFusion API
 * 
 * Implementa a interface ProviderInterface para o DhruFusion.
 * Toda comunicação com a API DhruFusion é feita aqui.
 * 
 * Formato de comunicação: POST com FormData + XML parameters
 * Formato de resposta: JSON com SUCCESS ou ERROR
 * 
 * Erros possíveis:
 * - PROVIDER_ERROR: Erro retornado pela API do DhruFusion
 * - TIMEOUT_ERROR: API não respondeu no tempo configurado
 * - PROVIDER_PARSE_ERROR: Resposta inválida da API
 * - PROVIDER_IP_ERROR: IP não autorizado no DhruFusion
 */

require_once __DIR__ . '/ProviderInterface.php';
require_once __DIR__ . '/../helpers/Logger.php';

class DhruFusionAdapter implements ProviderInterface
{
    private string $apiUrl;
    private string $username;
    private string $apiKey;

    public function __construct(string $apiUrl, string $username, string $apiKey)
    {
        // Normaliza URL
        $url = rtrim(trim($apiUrl), '/');
        if (!preg_match('#^https?://#i', $url)) {
            $url = 'https://' . $url;
        }
        if (!str_ends_with($url, '/api/index.php')) {
            $url .= '/api/index.php';
        }
        $this->apiUrl = $url;
        $this->username = $username;
        $this->apiKey = $apiKey;
    }

    /**
     * Chamada genérica à API DhruFusion
     * 
     * @param string $action Ação da API (accountinfo, imeiservicelist, etc.)
     * @param string $parametersXml XML de parâmetros
     * @param string $requestId ID da requisição para logs
     * @return array Resposta decodificada
     * @throws \RuntimeException Em caso de erro
     */
    private function callApi(string $action, string $parametersXml = '', string $requestId = ''): array
    {
        $startTime = microtime(true);
        $timeout = defined('PROVIDER_TIMEOUT') ? PROVIDER_TIMEOUT : 30;

        $postData = [
            'username' => $this->username,
            'apiaccesskey' => $this->apiKey,
            'action' => $action,
            'requestformat' => 'JSON',
            'parameters' => $parametersXml,
        ];

        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $this->apiUrl,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $postData,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HEADER => false,
            CURLOPT_USERAGENT => 'ProviderBackend/1.0',
        ]);

        $response = curl_exec($ch);
        $elapsed = (int)((microtime(true) - $startTime) * 1000);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        $curlErrno = curl_errno($ch);
        curl_close($ch);

        // Timeout
        if ($curlErrno === CURLE_OPERATION_TIMEOUTED) {
            Logger::providerCall($requestId, $action, $postData, null, $elapsed, 'ERROR');
            throw new \RuntimeException("Timeout: API não respondeu em {$timeout}s|TIMEOUT_ERROR");
        }

        // Erro cURL
        if ($curlErrno !== 0) {
            Logger::providerCall($requestId, $action, $postData, $curlError, $elapsed, 'ERROR');
            throw new \RuntimeException("Erro de conexão: {$curlError}|PROVIDER_ERROR");
        }

        // Parse JSON
        $data = json_decode($response, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            Logger::providerCall($requestId, $action, $postData, substr($response, 0, 500), $elapsed, 'ERROR');
            throw new \RuntimeException("Resposta inválida do fornecedor (HTTP {$httpCode})|PROVIDER_PARSE_ERROR");
        }

        // Erro DhruFusion
        if (isset($data['ERROR']) && is_array($data['ERROR'])) {
            $msg = $data['ERROR'][0]['MESSAGE'] ?? 'Erro desconhecido do fornecedor';
            $lower = strtolower($msg);
            $isIp = str_contains($lower, 'authentication') || str_contains($lower, 'ip') || str_contains($lower, 'not authorized');
            $category = $isIp ? 'PROVIDER_IP_ERROR' : 'PROVIDER_ERROR';
            
            Logger::providerCall($requestId, $action, $postData, $data, $elapsed, 'ERROR');
            throw new \RuntimeException("{$msg}|{$category}");
        }

        Logger::providerCall($requestId, $action, ['action' => $action], ['keys' => array_keys($data)], $elapsed, 'SUCCESS');
        return $data;
    }

    /**
     * Monta XML de parâmetros no formato DhruFusion
     */
    private function buildXml(array $params): string
    {
        $filtered = array_filter($params, fn($v) => $v !== null && $v !== '');
        if (empty($filtered)) return '';
        
        $inner = '';
        foreach ($filtered as $k => $v) {
            $key = strtoupper($k);
            $inner .= "<{$key}>{$v}</{$key}>";
        }
        return "<PARAMETERS>{$inner}</PARAMETERS>";
    }

    // === Implementação da Interface ===

    public function accountInfo(): array
    {
        return $this->callApi('accountinfo', '', $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function getServices(string $action = 'imeiservicelist'): array
    {
        $valid = ['imeiservicelist', 'fileservicelist'];
        if (!in_array($action, $valid)) {
            throw new \RuntimeException("Ação inválida: {$action}|VALIDATION_ERROR");
        }
        return $this->callApi($action, '', $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function getServiceDetails(string $serviceId): array
    {
        return $this->callApi('getimeiservicedetails', $this->buildXml(['ID' => $serviceId]), $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function getModels(string $serviceId): array
    {
        return $this->callApi('modellist', $this->buildXml(['ID' => $serviceId]), $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function getProviders(string $serviceId): array
    {
        return $this->callApi('providerlist', $this->buildXml(['ID' => $serviceId]), $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function getMep(): array
    {
        return $this->callApi('meplist', '', $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function createOrder(array $params): array
    {
        $action = ($params['order_type'] ?? 'imei') === 'file' ? 'placefileorder' : 'placeimeiorder';
        unset($params['order_type']);
        return $this->callApi($action, $this->buildXml($params), $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }

    public function checkStatus(string $orderId, string $orderType = 'imei'): array
    {
        $action = $orderType === 'file' ? 'getfileorder' : 'getimeiorder';
        return $this->callApi($action, $this->buildXml(['ID' => $orderId]), $_SERVER['HTTP_X_REQUEST_ID'] ?? '');
    }
}
