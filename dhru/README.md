# API DhruFusion em PHP

Este projeto e um kit de exemplo em PHP para consumir a API do `DhruFusion`.

Ele mostra como:

- autenticar na API com `username` e `apiaccesskey`
- consultar saldo e informacoes da conta
- listar servicos de IMEI, arquivo, modelos, provedores e MEPs
- criar pedidos de desbloqueio por IMEI
- criar pedidos baseados em arquivo
- consultar o status e os detalhes de pedidos ja enviados

Os arquivos deste diretorio nao formam uma aplicacao completa. Eles sao exemplos independentes de uso da API. Cada arquivo pode ser executado separadamente para testar uma acao especifica.

## Estrutura do projeto

### `dhrufusionapi.class.php`

E a classe principal do cliente da API.

Responsabilidades:

- monta os parametros em XML
- envia a requisicao HTTP via `cURL`
- autentica usando constantes definidas no script chamador
- envia a acao para `DHRUFUSION_URL/api/index.php`
- recebe a resposta e converte para array PHP usando `json_decode()`

Metodo principal:

- `action($action, $arr = array())`: envia uma acao da API, como `accountinfo`, `imeiservicelist` ou `placeimeiorder`

Constantes esperadas:

- `REQUESTFORMAT`
- `DHRUFUSION_URL`
- `USERNAME`
- `API_ACCESS_KEY`

Observacoes:

- depende da extensao `cURL`
- o modo debug imprime a resposta bruta em tela
- o projeto usa `REQUESTFORMAT = JSON`, que e o formato recomendado

### `header.php`

Arquivo apenas visual.

Ele define um CSS simples para melhorar a exibicao do `print_r()` no navegador, com estilos basicos para `body`, `td`, `th` e `h1`.

Nao faz autenticacao, nao envia requisicoes e nao contem regras de negocio.

### `get_account_info.php`

Consulta os dados da conta autenticada.

Acao usada:

- `accountinfo`

Serve para verificar:

- se as credenciais estao corretas
- se a API esta respondendo
- informacoes gerais da conta, saldo ou dados associados ao usuario

### `get_fileservice_list.php`

Lista os servicos disponiveis para pedidos por arquivo.

Acao usada:

- `fileservicelist`

Use este arquivo quando quiser descobrir:

- quais servicos de arquivo existem
- o `ID` de cada servico
- quais servicos podem ser usados em `place_file_order.php`

### `get_file_order_details.php`

Consulta os detalhes de um pedido de arquivo ja criado.

Acao usada:

- `getfileorder`

Parametro usado:

- `ID`: identificador do pedido

Use este script para verificar:

- status do pedido
- retorno final
- detalhes de processamento do pedido por arquivo

### `get_imeiservice_list.php`

Lista os servicos disponiveis para pedidos por IMEI.

Acao usada:

- `imeiservicelist`

Esse arquivo normalmente e o primeiro passo antes de enviar um pedido com `place_imei_order.php`, porque dele voce obtem o `SERVICEID`.

### `get_single_imei_service_details.php`

Consulta os detalhes de um servico especifico de IMEI.

Acao usada:

- `getimeiservicedetails`

Parametro usado:

- `ID`: identificador do servico

Serve para entender melhor um servico especifico, por exemplo:

- nome
- requisitos
- campos extras
- regras de uso

### `get_model_list.php`

Lista os modelos associados a um servico de IMEI.

Acao usada:

- `modellist`

Parametro usado:

- `ID`: `SERVICEID` obtido em `get_imeiservice_list.php`

Alguns servicos exigem que o pedido informe um modelo especifico. Esse script ajuda a descobrir os modelos validos.

### `get_provider_list.php`

Lista os provedores associados a um servico de IMEI.

Acao usada:

- `providerlist`

Parametro usado:

- `ID`: `SERVICEID` obtido em `get_imeiservice_list.php`

Serve para identificar quais operadoras ou provedores sao aceitos por determinado servico.

### `get_mep_list.php`

Lista valores MEP disponiveis.

Acao usada:

- `meplist`

Esse tipo de informacao pode ser necessario em alguns servicos especificos, especialmente quando a API exige um campo `MEP` no pedido.

### `place_imei_order.php`

Cria um pedido por IMEI.

Acao usada:

- `placeimeiorder`

Parametros ja mostrados no exemplo:

- `IMEI`: IMEI do aparelho
- `ID`: `SERVICEID` do servico escolhido

Parametros opcionais ou condicionais comentados no arquivo:

- `MODELID`
- `PROVIDERID`
- `MEP`
- `PIN`
- `KBH`
- `PRD`
- `TYPE`
- `REFERENCE`
- `LOCKS`

Importante:

- o comentario no arquivo indica que alguns parametros sao obrigatorios dependendo do servico escolhido
- antes de enviar o pedido, consulte o servico em `get_single_imei_service_details.php`
- em muitos casos, tambem sera necessario consultar `get_model_list.php`, `get_provider_list.php` ou `get_mep_list.php`

### `get_imei_orders_details.php`

Consulta os detalhes de um pedido por IMEI ja enviado.

Acao usada:

- `getimeiorder`

Parametro usado:

- `ID`: referencia do pedido

O proprio comentario do arquivo informa que esse `ID` vem de `placeimeiorder`, normalmente retornado como referencia do pedido criado.

### `place_file_order.php`

Cria um pedido baseado em arquivo.

Acao usada:

- `placefileorder`

Parametros usados no exemplo:

- `ID`: servico de arquivo
- `FILENAME`: nome do arquivo enviado
- `FILEDATA`: conteudo do arquivo em `base64`

Fluxo:

1. obter o servico com `get_fileservice_list.php`
2. definir o nome do arquivo
3. codificar o conteudo com `base64_encode()`
4. enviar com `placefileorder`
5. consultar depois usando `get_file_order_details.php`

## Como configurar

Todos os scripts de exemplo repetem a mesma configuracao no topo. Antes de usar, substitua estes valores em cada arquivo:

```php
define("REQUESTFORMAT", "JSON");
define('DHRUFUSION_URL', "http://yoursite.com/");
define("USERNAME", "XXXXXXXX");
define("API_ACCESS_KEY", "XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX");
```

Preencha assim:

- `DHRUFUSION_URL`: URL base do seu painel DhruFusion
- `USERNAME`: usuario da API
- `API_ACCESS_KEY`: chave de acesso da API
- `REQUESTFORMAT`: mantenha `JSON`

Exemplo:

```php
define("REQUESTFORMAT", "JSON");
define('DHRUFUSION_URL', "https://seudominio.com");
define("USERNAME", "meu_usuario");
define("API_ACCESS_KEY", "MINHA-CHAVE-DA-API");
```

Observacao importante:

- o arquivo monta a URL final como `DHRUFUSION_URL.'/api/index.php'`
- por isso, normalmente a constante deve conter apenas a URL base do site, sem duplicar `/api/index.php`

## Requisitos

- PHP com extensao `cURL` habilitada
- acesso a um servidor DhruFusion valido
- credenciais de API ativas
- ambiente capaz de executar scripts PHP no navegador ou via servidor local

## Como usar

### 1. Teste a conexao

Comece por:

- `get_account_info.php`

Se esse script funcionar, as credenciais e a comunicacao com a API provavelmente estao corretas.

### 2. Liste os servicos

Para IMEI:

- execute `get_imeiservice_list.php`

Para arquivo:

- execute `get_fileservice_list.php`

### 3. Descubra parametros adicionais

Se o servico de IMEI exigir dados extras, consulte:

- `get_single_imei_service_details.php`
- `get_model_list.php`
- `get_provider_list.php`
- `get_mep_list.php`

### 4. Envie o pedido

Para pedido IMEI:

- use `place_imei_order.php`

Para pedido por arquivo:

- use `place_file_order.php`

### 5. Consulte o status

Pedidos IMEI:

- `get_imei_orders_details.php`

Pedidos por arquivo:

- `get_file_order_details.php`

## Fluxo recomendado

### Fluxo de IMEI

1. executar `get_imeiservice_list.php`
2. pegar o `SERVICEID`
3. opcionalmente consultar `get_single_imei_service_details.php`
4. se necessario, consultar modelos, provedores ou MEP
5. executar `place_imei_order.php`
6. guardar a referencia retornada
7. executar `get_imei_orders_details.php` para acompanhar o pedido

### Fluxo de arquivo

1. executar `get_fileservice_list.php`
2. pegar o `SERVICEID`
3. preparar o arquivo e converter seu conteudo para base64
4. executar `place_file_order.php`
5. guardar o identificador do pedido
6. executar `get_file_order_details.php` para consultar o resultado

## Exemplo rapido de execucao

Se estiver rodando em servidor local, voce pode acessar no navegador:

- `http://localhost/api/get_account_info.php`
- `http://localhost/api/get_imeiservice_list.php`

Cada script imprime a resposta com:

```php
echo '<PRE>';
print_r($request);
echo '</PRE>';
```

Ou seja, a saida e mostrada diretamente na tela para inspecao manual.

## Observacoes tecnicas

- o kit e antigo e foi publicado como exemplo, entao a estrutura e simples e repetitiva
- as credenciais estao duplicadas em todos os arquivos; em um projeto real, o ideal e centralizar isso em um arquivo de configuracao
- `header.php` usa a tag curta `<?`, que pode depender da configuracao do PHP; o ideal moderno seria `<?php`
- `CURLOPT_SSL_VERIFYPEER` esta como `false`; isso facilita testes, mas nao e uma configuracao ideal para producao

## Melhorias recomendadas

Se voce quiser evoluir esse kit para uso real, vale a pena:

- mover configuracoes para um unico arquivo, como `config.php`
- evitar repetir `define()` em todos os scripts
- validar respostas da API antes de usar os dados
- tratar erros de `cURL` e respostas invalidas com mais detalhes
- criar uma interface unica em vez de varios scripts isolados
- proteger melhor credenciais e nao deixar chaves diretamente no codigo

## Resumo dos arquivos

| Arquivo | Para que serve |
|---|---|
| `dhrufusionapi.class.php` | Cliente principal da API |
| `header.php` | Estilo visual da saida HTML |
| `get_account_info.php` | Consulta dados da conta |
| `get_fileservice_list.php` | Lista servicos de arquivo |
| `get_file_order_details.php` | Consulta pedido de arquivo |
| `get_imeiservice_list.php` | Lista servicos de IMEI |
| `get_single_imei_service_details.php` | Detalhes de um servico IMEI |
| `get_model_list.php` | Lista modelos de um servico |
| `get_provider_list.php` | Lista provedores de um servico |
| `get_mep_list.php` | Lista MEPs disponiveis |
| `place_imei_order.php` | Cria pedido por IMEI |
| `get_imei_orders_details.php` | Consulta pedido por IMEI |
| `place_file_order.php` | Cria pedido por arquivo |
