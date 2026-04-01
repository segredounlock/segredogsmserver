<?php
/**
 * Interface abstrata para provedores de serviço
 * 
 * Compatível com PHP 7.3+
 */
interface ProviderInterface
{
    /** Consulta saldo/informações da conta */
    public function accountInfo();

    /** Lista serviços (imeiservicelist, fileservicelist, etc.) */
    public function getServices($action = 'imeiservicelist');

    /** Detalhes de um serviço IMEI */
    public function getServiceDetails($serviceId);

    /** Lista modelos de um serviço */
    public function getModels($serviceId);

    /** Lista provedores/redes de um serviço */
    public function getProviders($serviceId);

    /** Lista MEP */
    public function getMep();

    /** Cria pedido (IMEI ou File) */
    public function createOrder($params);

    /** Consulta status de pedido */
    public function checkStatus($orderId, $orderType = 'imei');
}
