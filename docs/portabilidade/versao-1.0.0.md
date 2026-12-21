# Segredo GSM Server 1.0.0

Primeiro pacote de instalação independente: instalador pelo terminal e pelo navegador,
motor único, configurações, backup criptografado, restauração e atualização.

## Baixar e instalar
1. Baixe `segredo-gsm-1.0.0.tar.gz` e `segredo-gsm-1.0.0.tar.gz.sha256` desta versão.
2. No Linux, na pasta dos dois arquivos, execute:

```bash
sha256sum -c segredo-gsm-1.0.0.tar.gz.sha256
mkdir segredo-gsm
tar -xzf segredo-gsm-1.0.0.tar.gz -C segredo-gsm
cd segredo-gsm
bash install.sh
```

Leia `docs/portabilidade/README.md` antes de instalar. Requer uma VPS Linux com
Docker e Docker Compose v2, domínio apontado ao servidor e portas 80/443 liberadas.

## Privacidade e acesso
O repositório permanece privado; entre na conta GitHub autorizada para baixar.
Para atualizar pelo servidor, configure um token pessoal com acesso apenas a
`segredounlock/segredogsmserver` e permissão **Contents: Read-only**.
Guarde-o pelo menu **4 → 6 (Acesso privado ao GitHub)**; nunca cole a chave no chat,
em comandos, no código ou nos anexos da versão. Consulte o guia para os detalhes.

## Limites desta versão
O pacote não contém dados, arquivos enviados por clientes ou credenciais.
Google/Apple, IA, SMTP e fornecedores precisam das contas próprias configuradas no servidor.
Os testes do motor não substituem um teste completo em VPS com Docker.
Não migre o domínio nem os dados definitivos antes desse teste.