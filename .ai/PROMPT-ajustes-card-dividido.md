# Prompt: ajustes finos do card dividido (tablets e telas quase quadradas)

Princípio guia: antes de cada decisão visual, pergunte "o que a Apple faria?". Conteúdo em primeiro lugar, espaço em vez de linhas e bordas, um único destaque por tela, toque mínimo de 44px e movimento curto com mola.

Leia antes `.ai/DESIGN.md`, seção "Compartilhar a mão (imagem dos Stories)". O layout "card dividido" está aprovado. Mexa só no que está abaixo e, no final, atualize o DESIGN.md com as novas regras (pedido do usuário em 26/11/2026), substituindo as regras antigas que elas contradizem.

## 1. Mascote tem prioridade sobre o carimbo
Hoje o mascote pede só 120px ao card e o QR fica com ~40px, ilegível para outra câmera.
- Nova regra: o QR da prévia tem no mínimo 80px. Pelas medidas do asset (QR com 40% da largura do mascote), o mascote precisa de no mínimo 200×250px
- O mascote pede esse mínimo ao card e cresce até 240×300px com o que sobrar
- O carimbo usa o espaço restante, entre 110px e 150px, e pode invadir a lista de yaku conforme a regra já definida (até 35%, opacidade 0,85, mix-blend-mode screen)
- Faltando altura, encolher nesta ordem: carimbo (até sumir), pontos e por fim a foto cede altura ao card. O mascote nunca fica abaixo do mínimo
- Se a coluna de resultado não comportar mascote + carimbo lado a lado, o carimbo sobe e invade mais a lista, mas nunca cobre título, pontos nem QR

## 2. Cantos da foto
- A foto tem o mesmo raio do card (28px) nos cantos da esquerda e 0 nos da direita
- Nenhum pedaço do fundo do card aparece atrás da foto nos cantos (conferir com zoom no canto de cima à esquerda)
- Foto em pé centralizada na coluna: os cantos arredondados ficam na coluna, não na foto

## 3. Destaque do Compartilhar na cápsula
- Só no card dividido: o Compartilhar ganha uma pílula de fundo com o roxo do app a 18%, border-radius de 999px, dentro da cápsula
- Ícone e rótulo do Compartilhar em roxo claro
- Os outros botões continuam sem fundo
- Não mexer no trilho do celular deitado (o botão redondo de 52px continua lá)

## 4. Inclinação do carimbo
Na prévia do card dividido o carimbo aparece reto. Aplicar a mesma inclinação do `svgDoCarimbo` (entre -8° e -14°, pela semente da mão), igual ao celular e à imagem exportada.

## Teste
- Viewports: 1024x768, 1180x820, 1366x1024, 1280x800 e, para conferir que nada mudou, 390x844 e 844x390
- Mãos: abaixo de Mangan, Sanbaiman com 4 yaku e uma mão com 7 yaku
- Escanear o QR da prévia com outro celular a ~30cm
- Confirmar: QR com no mínimo 80px, cantos da foto alinhados ao card, Compartilhar destacado só na cápsula, carimbo inclinado e inteiro
- No final, liste os arquivos alterados e as linhas do DESIGN.md que mudaram
