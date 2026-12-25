# Acessibilidade

Regras que valem em toda tela nova ou alterada. A referência é a WCAG 2.2 nível AA, base da ABNT NBR 17225:2025.

O que uma pessoa cega, com baixa visão ou que usa teclado **precisa** fica sempre ligado, sem botão para desligar. Só vira ajuste o que depende da **pessoa**. Nunca esconda uma regra fixa atrás de um ajuste.

O que o app fala e como o leitor de tela é usado está em `docs/acessibilidade.md`. As medidas de tela estão em `DESIGN.md`.

## Regras fixas

| # | Regra | Base |
|---|---|---|
| 1 | Um `h1` por tela, títulos em ordem, sem pular nível | 2.1 Títulos |
| 2 | Nome de botão e link faz sentido sozinho e começa pelo texto visível | 2.2 Links |
| 3 | Tudo funciona pelo teclado, com foco visível e atalho para pular o menu | 2.2 Links, princípio Operável |
| 4 | Conteúdo longo tem sumário e volta ao sumário | 2.3 Sumário |
| 5 | Imagem com informação tem descrição curta. Ícone decorativo tem `aria-hidden` | 2.4 Imagens |
| 6 | Gráfico tem os mesmos dados em texto perto dele | 2.4 Imagens complexas |
| 7 | Arquivo para baixar diz o formato e, quando der, o tamanho | 2.5 Documentos |
| 8 | Frase curta, voz ativa. Sigla e termo de mahjong têm explicação | 2.6 Texto |
| 9 | Contraste de 4,5:1 no texto e 3:1 em texto grande, ícone e borda de controle | 2.7 Contraste |
| 10 | Nada depende só de cor, forma, posição ou som | 2.8 Cor |
| 11 | Som, fala e animação longa só começam com um toque e podem parar | 2.9 Multimídia |
| 12 | Erro aparece em texto, junto do campo, e diz como corrigir | 1.1, recomendação 3.3 |

A coluna Base indica a seção do curso citado em `REFERENCES.md`.

## Regras configuráveis

Ficam em Ajustes › Acessibilidade. A primeira opção é o padrão.

| Ajuste | Opções | Para quem |
|---|---|---|
| Tamanho do texto | Padrão · Grande · Maior · Máximo | Baixa visão |
| Contraste | Automático · Ligado · Desligado | Baixa visão, tela no sol |
| Cores para daltonismo | Desligado · Ligado | Quem confunde verde e vermelho |
| Movimento | Automático · Reduzido | Enjoo ou distração com animação |
| Área de toque ampliada | Desligado · Ligado | Dificuldade motora |
| Tempo dos avisos | Padrão · Dobro · Até eu fechar | Leitura mais lenta |
| Narração por voz | Desligado · Ligado | Pessoas cegas |

## Como conferir

- `npm run test:a11y`: axe-core nas telas e folhas principais, um `h1` por tela, atalho do teclado e cada ajuste.
- `npm run test:ux`: nada cortado nem sobreposto, também com o texto no Máximo.
- `npm run test:tema`: contraste das paletas.
- Os testes não substituem a passada com TalkBack, VoiceOver e NVDA do `CHECKLIST.md`.
