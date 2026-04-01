<?php
/**
 * Adapter: DhruFusion API
 * 
 * Compatível com PHP 7.3+
 * Toda comunicação com a API DhruFusion é feita aqui.
 */

require_once __DIR__ . '/ProviderInterface.php';
require_once __DIR__ . '/../helpers/Logger.php';

class DhruFusionAdapter implements ProviderInterface
{
    private $apiUrl;
    private $username;
    private $apiKey;

    public function __construct($apiUrl, $username, $apiKey)
    {
        $url = rtrim(trim($apiUrl), '/');
        if (!preg_match('#^https?://#i', $url)) {
            $url = 'https://' . $url;
        }
        if (substr($url, -14) !== '/api/index.php') {
            $url .= '/api/index.php';
        }
        $this->apiUrl = $url;
        $this->username = $username;
        $this->apiKey = $apiKey;
    }

    /**
     * Chamada genérica à API DhruFusion
     */
    private function callApi($action, $parametersXml = '', $requestId = '')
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
            $isIp = (strpos($lower, 'authentication') !== false) || (strpos($lower, 'ip') !== false) || (strpos($lower, 'not authorized') !== false);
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
    private function buildXml($params)
    {
        $filtered = array_filter($params, function($v) {
            return $v !== null && $v !== '';
        });
        if (empty($filtered)) return '';
        
        $inner = '';
        foreach ($filtered as $k => $v) {
            $key = strtoupper($k);
            $inner .= "<{$key}>{$v}</{$key}>";
        }
        return "<PARAMETERS>{$inner}</PARAMETERS>";
    }

    // === Implementação da Interface ===

    public function accountInfo()
    {
        return $this->callApi('accountinfo', '', isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function getServices($action = 'imeiservicelist')
    {
        $valid = ['imeiservicelist', 'fileservicelist'];
        if (!in_array($action, $valid)) {
            throw new \RuntimeException("Ação inválida: {$action}|VALIDATION_ERROR");
        }
        return $this->callApi($action, '', isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function getServiceDetails($serviceId)
    {
        return $this->callApi('getimeiservicedetails', $this->buildXml(['ID' => $serviceId]), isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function getModels($serviceId)
    {
        return $this->callApi('modellist', $this->buildXml(['ID' => $serviceId]), isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function getProviders($serviceId)
    {
        return $this->callApi('providerlist', $this->buildXml(['ID' => $serviceId]), isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function getMep()
    {
        return $this->callApi('meplist', '', isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function createOrder($params)
    {
        $action = (isset($params['order_type']) && $params['order_type'] === 'file') ? 'placefileorder' : 'placeimeiorder';
        unset($params['order_type']);
        return $this->callApi($action, $this->buildXml($params), isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }

    public function checkStatus($orderId, $orderType = 'imei')
    {
        $action = $orderType === 'file' ? 'getfileorder' : 'getimeiorder';
        return $this->callApi($action, $this->buildXml(['ID' => $orderId]), isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : '');
    }
}
