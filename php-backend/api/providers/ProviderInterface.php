<?php
/**
 * Interface abstrata para provedores de serviço
 * 
 * Qualquer fornecedor (DhruFusion, GSMServer, outro) deve implementar esta interface.
 * Permite trocar fornecedor no futuro sem alterar o router ou as Edge Functions.
 * 
 * Métodos obrigatórios:
 * - accountInfo(): Consulta saldo/informações da conta
 * - getServices(action): Lista serviços (IMEI, File, etc.)
 * - getServiceDetails(serviceId): Detalhes de um serviço
 * - getModels(serviceId): Lista modelos de um serviço
 * - getProviders(serviceId): Lista provedores/redes de um serviço
 * - getMep(): Lista MEP
 * - createOrder(params): Cria pedido (IMEI ou File)
 * - checkStatus(orderId, orderType): Consulta status de pedido
 */
interface ProviderInterface
{
    /**
     * @param string $apiUrl URL da API do fornecedor
     * @param string $username Usuário da API
     * @param string $apiKey Chave da API
     */
    public function __construct(string $apiUrl, string $username, string $apiKey);

    /** Consulta saldo/informações da conta */
    public function accountInfo(): array;

    /** Lista serviços (imeiservicelist, fileservicelist, etc.) */
    public function getServices(string $action = 'imeiservicelist'): array;

    /** Detalhes de um serviço IMEI */
    public function getServiceDetails(string $serviceId): array;

    /** Lista modelos de um serviço */
    public function getModels(string $serviceId): array;

    /** Lista provedores/redes de um serviço */
    public function getProviders(string $serviceId): array;

    /** Lista MEP */
    public function getMep(): array;

    /** Cria pedido (IMEI ou File) */
    public function createOrder(array $params): array;

    /** Consulta status de pedido */
    public function checkStatus(string $orderId, string $orderType = 'imei'): array;
}
