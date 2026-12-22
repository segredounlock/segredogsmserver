# Missão: Segredo GSM Server independente

- [x] Adicionar download JSON na central de backup; seis testes passaram e navegador validou download, falha e celular com dados simulados.
- [ ] Validar download JSON com os dados reais — aguarda o Lovable Cloud voltar a responder; tentativa de sessão retornou banco indisponível.

- [x] Inventário de módulos, dados, integrações e dependências da nuvem.
- [x] Motor único de instalação, backup, restauração, atualização e recuperação.
- [x] Instalador SSH interativo (menu com 9 opções).
- [x] Assistente Web `/install` com token temporário e bloqueio após instalação.
- [x] Docker, Compose, proxy HTTPS, volumes e healthchecks.
- [x] Central administrativa de backup (Admin → Backup e Restauração).
- [x] Criptografia, SHA-256, manifesto e verificação de compatibilidade (testado).
- [x] Atualizador por GitHub com backup, migrações, teste e reversão.
- [x] Alternativas para login social e IA fora da Lovable.
- [ ] Teste completo em uma VPS real com Docker (o ambiente daqui não tem Docker) — aguarda servidor do usuário.
- [x] Repositório GitHub preenchido no pacote: `segredounlock/segredogsmserver`.
- [x] Preparar publicação automática da versão 1.0.0, instruções e suporte a acesso privado.
- [ ] Confirmar publicação da versão 1.0.0 e seus dois anexos — aguarda sincronização e execução da automação no GitHub.
- [ ] Migração definitiva dos dados — só após teste e autorização do usuário.
