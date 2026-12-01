# Prompt: foto pequena em celulares baixos (iPhone SE)

Base: leia .ai/DESIGN.md (Princípios e "Compartilhar a mão"), .ai/PATTERNS.md e .ai/CHECKLIST.md. As regras abaixo já estão no DESIGN.md (26/11/2026). Se o código contradisser o arquivo, o arquivo vale.

## Problema
No iPhone SE (375x667), layout empilhado, a foto encolhe para ~24% da altura e fica pequena, com faixas de blur dos lados. A regra antiga encolhia a foto primeiro e o carimbo ainda tirava 76px dela. Além disso, o carimbo cobre o "1 han" do Pinfu e do Menzen Tsumo.

## 1. Foto é a última a encolher
- A foto nunca fica abaixo de 36% da altura útil
- Ordem de encolhimento quando falta espaço:
  1. Carimbo encolhe (até 110px) e depois some
  2. Barra de ações vira compacta (item 2)
  3. Cartões de yaku mais baixos (até 30px)
  4. Mascote encolhe
  5. Pontos encolhem
  6. Só então a foto
- A reserva de 76px do carimbo só acontece se a foto continuar com 36% ou mais

## 2. Barra de ações compacta (altura útil abaixo de 720px)
- Uma linha só: Refazer, Salvar e Descartar só com ícone à esquerda (44px de toque, aria-label, Descartar em vermelho) e o Compartilhar largo à direita, ocupando o resto
- Substitui as duas linhas atuais e libera ~56px para a foto
- Acima de 720px, a barra atual não muda

## 3. Carimbo não cobre o han
- O carimbo pode invadir a lista de yaku, mas nunca a coluna da direita com os valores (6 han, 3 han...)
- Ajustar o cálculo em posicaoCarimbo.ts para tratar essa coluna como área proibida, como já faz com título, pontos e QR

## Teste
- Viewports: 375x667 (iPhone SE), 360x640, 390x844, 440x956 e 768x1024 (não pode piorar)
- Foto em pé e foto deitada; mãos abaixo de Mangan, Sanbaiman com 4 yaku e mão com 7 yaku
- Confirmar no iPhone SE: foto com 36% ou mais da altura, valores de han limpos, barra em uma linha e nada cortado
- No final, liste os arquivos alterados e, se alguma regra do DESIGN.md precisar mudar, diga qual e por quê
