
User aponta que a "linha vermelha" inferior sumiu. Olhando a screenshot (image-207), há uma linha vertical vermelha visível na borda direita da tela — provavelmente a barra de scroll customizada ou um elemento decorativo. Mas o "de baixo" sugere que era uma linha horizontal vermelha que existia antes (separador entre hero e próxima seção) e agora desapareceu.

Preciso investigar onde estava essa linha vermelha. Vou procurar no HeroSection e Index por elementos com cor primary/red/destructive que sejam linhas (h-px, h-0.5, border-t, divider).

## Investigação necessária

1. Ler `src/components/landing/HeroSection.tsx` — procurar pela linha divider que existia
2. Verificar se a vinheta lateral fixa nova (`z-[5]`) está cobrindo essa linha
3. Verificar `PromoBannersCarousel` e área entre hero/services

## Hipótese principal

A vinheta lateral fixa adicionada com `z-[5]` em `Index.tsx` está sobrepondo a linha divisória vermelha/primária do hero (que provavelmente fica com z-index menor ou normal). O fade preto cobre as pontas da linha, fazendo parecer que sumiu — ou a linha foi acidentalmente removida em alguma edição anterior.

## Plano

1. Investigar `HeroSection.tsx` e arquivos relacionados pra localizar a linha vermelha original
2. Se ela existe mas está coberta: reduzir z-index da vinheta OU aumentar z-index da linha
3. Se foi removida: re-adicionar como `<div className="absolute inset-x-0 bottom-0 h-px bg-primary/60" />` no final do hero

Vou apresentar o plano após confirmar com leitura do código.
