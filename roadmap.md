# Missão: Segredo GSM Server independente

- [ ] Inventariar módulos, dados, integrações, arquivos e dependências da nuvem.
- [ ] Criar motor único de instalação, backup, restauração, atualização e recuperação.
- [ ] Criar instalador SSH interativo e idempotente.
- [ ] Criar assistente Web `/install` protegido por token temporário e bloqueio após instalação.
- [ ] Preparar Docker, Compose, proxy HTTPS, volumes, variáveis e healthchecks.
- [ ] Criar central administrativa de backup e restauração sem expor segredos.
- [ ] Criar exportação criptografada, manifesto, SHA-256 e validação de compatibilidade.
- [ ] Criar atualizador por GitHub com backup, migrações, teste e rollback.
- [ ] Testar fluxos em ambiente isolado sem alterar a produção.
- [ ] Gerar pacote versionado e documentação completa de operação.
- [ ] Registrar limitações reais e qualquer verificação ainda pendente.

## Restrições
- Não remover a Lovable Cloud.
- Não alterar o banco de produção nem migrar dados definitivamente.
- Não expor senhas, tokens ou chaves privadas no frontend, repositório ou logs.
- Preservar o sistema e o design atuais.
