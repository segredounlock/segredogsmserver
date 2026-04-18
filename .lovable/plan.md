

## Diagnóstico

A imagem "Unlocking SELAOF!" é o arquivo estático `src/assets/banner-imei.jpg` — usado como **fallback padrão** da categoria "Serviços IMEI" quando não há banner customizado no admin.

No banco, os 3 banners de categoria existem mas estão **desativados e sem imagem**, então o código usa os assets estáticos (`banner-imei.jpg`, `banner-server.jpg`, `banner-tools.jpg`).

## Opções para resolver

Preciso saber qual caminho você quer:

**A) Gerar 3 imagens novas com IA** (recomendado)
- Crio imagens profissionais temáticas (1200×540) para IMEI, Servidor e Ferramentas
- Salvo como novos assets e substituo os antigos `banner-imei.jpg` / `banner-server.jpg` / `banner-tools.jpg`
- Resultado: visual limpo sem o "Unlocking SELAOF!" feio, e admin continua podendo sobrescrever

**B) Remover totalmente a imagem de fundo**
- Banners viram blocos sólidos com gradiente colorido (vermelho/verde/laranja) + ícone, sem foto
- Visual mais minimalista, sem qualquer imagem de fundo

**C) Você mesmo enviar pelo admin**
- Vá em `/admin/banners` → aba "Banner Categoria" → edite os 3, faça upload das suas imagens e ative
- Não preciso mexer em nada no código

**D) Eu desativo o fallback**
- Se nenhum banner do admin estiver ativo, mostro só gradiente sólido (mesma coisa que B mas só ativa quando admin não definiu nada)

## Minha recomendação

**Opção A** — gero as 3 imagens com IA agora (estilo dark com smartphones/cadeado para IMEI, racks de servidor para Server, ferramentas/chaves para Tools), sobrescrevo os assets, e o painel admin continua funcionando normalmente para você trocar quando quiser.

Qual você prefere?

