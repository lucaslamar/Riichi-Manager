# Padrões de desenvolvimento

Estes padrões orientam novas alterações, implementações e refatorações futuras. O código existente pode ainda não segui-los integralmente; não amplie o escopo de uma tarefa apenas para padronizá-lo.

## Código

- Prefira soluções simples, diretas e legíveis a abstrações ou complexidade desnecessárias. Reutilize recursos existentes quando apropriado.
- Use nomes consistentes, descritivos e que expressem a intenção de variáveis, funções, classes e arquivos. Prefira português, respeitando o contexto, termos técnicos e convenções existentes.
- Mantenha funções pequenas e com uma responsabilidade bem definida. Evite misturar operações distintas em uma mesma função.
- Prefira retornos antecipados quando reduzirem aninhamento e facilitarem a leitura, sem prejudicar a clareza.
- Evite duplicação de lógica. Quando uma regra ou comportamento precisar ser reutilizado, avalie uma solução compartilhada sem criar abstrações prematuras.
- Prefira código autoexplicativo. Use comentários apenas quando necessários para esclarecer decisões, regras de negócio ou comportamentos que o código não expressa bem. Mantenha-os atualizados.
- Evite efeitos colaterais inesperados. Funções devem ter comportamentos previsíveis e responsabilidades claras.
- Trate erros de forma explícita. Não oculte falhas nem utilize valores padrão que possam mascarar problemas.
- Separe lógica de domínio, interface e APIs de plataforma. Preserve as fronteiras definidas em [ARCHITECTURE.md](ARCHITECTURE.md).
- Organize classes e módulos de acordo com suas responsabilidades. Evite concentrar regras de negócio independentes em um único lugar.
- Preserve contratos existentes e evite mudanças de comportamento não solicitadas. Consulte o usuário quando a regra de negócio estiver incerta.

## Testes e confiabilidade

- Escreva testes para regras de negócio, cálculos e comportamentos importantes.
- Prefira testes independentes, determinísticos e que verifiquem resultados observáveis.
- Evite testes excessivamente acoplados à implementação interna. Priorize o comportamento esperado.
- Ao corrigir um erro, considere adicionar um teste que reproduza o problema e impeça sua recorrência.
- Não altere regras de negócio apenas para facilitar a implementação ou os testes.

## Interface e dados

- Siga os componentes, estilos e padrões de acessibilidade existentes. Use rótulos acessíveis, não dependa apenas de cor e respeite a privacidade das preferências do usuário.
- Mantenha textos de interface em `public/locales` e use `useI18n` nos componentes. A busca segue o idioma ativo, `en` e `pt-BR`; conteúdo longo do guia de aprendizado é uma exceção organizada por idioma no próprio domínio.
- Evite componentes com responsabilidades excessivas. Separe apresentação, interação e lógica quando isso melhorar a clareza e a manutenção.
- Ao alterar a inicialização de tema ou preferências visuais, mantenha `index.html` e `src/compartilhado/preferencias/PreferenciasProvider.tsx` consistentes: o HTML aplica preferências antes da primeira pintura.
- Respeite as fronteiras de persistência e use os adaptadores existentes para recursos de plataforma. Preserve o funcionamento no GitHub Pages.
- Evite duplicar estados ou manter informações derivadas que possam ser calculadas a partir dos dados existentes.

- Relatórios para compartilhar saem de funções puras que devolvem `Relatorio` (`src/compartilhado/relatorio`). Tela nova que compartilha cria uma função `relatorioDe…` em vez de montar imagem na interface.
- O sorteio mitigado (custos, ventos, tentativas) fica em `src/compartilhado/sorteio/`, usado pelo Torneio e pelo Clube. Não crie custo por formato nem por tela.
- Grade de torneio pronta ou construída: varie só por bijeção de jogadores e ordem de mesas e rodadas. Nunca permute assentos dentro da mesa, que é o que equilibra os ventos. Dados de grade são calculados por este app (`npm run gerar:grades`), não copiados de terceiros.
- Busca que roda no celular tem prazo em `performance.now()`, além do orçamento: o tempo do aparelho manda.
- Antes de oferecer "sortear de novo", confirme que o resultado pode mudar (sorteio, e não classificação ou grade pronta).
- Texto novo entra nos 7 idiomas: o `test:i18n` falha se faltar uma chave.
- O glossário do Aprender usa `doGlossario(id)` sempre que o termo existe no Guia de bolso, para as duas telas dizerem a mesma coisa. Texto próprio só para termos que são só do guia (como Genbutsu e Suji).
- Altura de tela e de folha usa `dvh`, nunca `vh`: no iPad e no celular, `100vh` é maior que a área visível com a barra do navegador. Troque só em contêineres de tela e folhas, não em busca e troca global.
- Ação principal presa embaixo: `position: fixed` (ou `sticky`) com `bottom: var(--altura-barra-inferior)` e fundo sólido. Na faixa de iPad 11" a variável já soma a área segura. Fora dela, some `env(safe-area-inset-bottom)` uma vez só.
- Folha com conteúdo longo: cabeçalho fixo e corpo com `overflow-y: auto` e `overscroll-behavior: contain`, com altura máxima pela altura visível.
- Aviso passageiro (como o de instalar) fica acima da barra inferior e das dicas, nunca por cima de botão principal, e some quando uma folha abre.
- Ajuste para uma classe de iPad entra numa faixa de media query própria, que não alcance as referências travadas (iPad mini e Pro 13). Nada de detectar aparelho pelo navegador.

## Modos de jogo

- O layout é um só para todos os modos de jogo (Riichi, MCR e os que vierem, como o coreano). Cada modo troca só as regras, os cálculos e o conteúdo do guia e do tutorial. Melhorias de UX e design valem para todos os modos.
- Antes de criar uma tela para um modo, parametrize a do Riichi pelo `useModoJogo()` ou por props, com o conteúdo e as regras do modo. O Riichi deve continuar idêntico, conferido por testes e no navegador.
- Texto que muda com o modo é chave em `modo.<modo>` nos locales, não `if` de modo no JSX.
- Exemplos: o Guia de bolso (`ModalYakus`) e o Tutorial (`GuiaAprender`, com `conteudoGuia(idioma)` no Riichi e `criarConteudoMcr(t)` no MCR) são os mesmos nos dois modos. A Nova partida do placar MCR usa `CardAssento`, `sortearAssentos` e as classes `ptd-*` da Nova partida do Riichi.

## Manutenção e refatoração

- Faça alterações incrementais e preserve o funcionamento existente.
- Refatore apenas o necessário para atender ao objetivo da tarefa, melhorar a clareza ou corrigir problemas diretamente relacionados.
- Evite misturar refatorações amplas com implementações de funcionalidades.
- Remova código obsoleto, imports não utilizados e trechos desnecessários quando estiverem diretamente relacionados à alteração.
- Priorize legibilidade e facilidade de manutenção em vez de otimizações prematuras.
- Considere que outras pessoas precisarão compreender, revisar e dar continuidade ao código.

Consulte [arquitetura](../docs/arquitetura.md), [fluxo da calculadora](../docs/calculadora-fluxo.md) e [acessibilidade](../docs/acessibilidade.md) para detalhes, conferindo o código quando necessário.

## Câmera e compartilhar arquivo

- Monte o arquivo antes do toque e chame `navigator.share` direto no toque, sem `await` antes: o iOS perde o gesto e não abre a folha. A prévia recompõe a imagem ao trocar o layout.
- Sempre desligue as faixas da câmera ao capturar, fechar, desmontar e quando o app vai para o segundo plano (`visibilitychange`).
- Imagens para compartilhar são desenhadas no Canvas 2D por funções que recebem tudo por argumento, sem html2canvas.

## Desktop (≥ 1024px com mouse)

Briefing do usuário de 29/11/2026. Os layouts de desktop valem com `(min-width: 1024px) and (hover: hover) and (pointer: fine)`: o iPad deitado continua com o layout de toque e as capturas travadas não mudam. Abaixo de 1024px nada muda. A exceção é o relógio LCD, que também tem versão para celular.

- Painel lateral sticky: coluna de 360px à direita, `position: sticky; top: 24px`. O painel envolve o rodapé que já existe, e abaixo de 1024px fica com `display: contents`, então o celular segue igual. O que só existe no PC entra com `useMediaQuery` (nada de duplicar `id` ou controle).
- Lista da inscrição no PC: o mesmo editor de sempre, só com uma borda (`--linha-divisoria`, raio do tema). O caderno pautado do briefing (pauta, margem numerada e "Mesa N") foi feito e desfeito no mesmo dia, a pedido do usuário: ficou estranho, e ele queria só a borda e o jeito de antes. Ela preenche a altura da tela (`min-height: max(464px, 100dvh - 156px)` no campo). O "Cadastrar" aparece só na linha do cursor ou sob o mouse, e "Cadastrar todos (N)" fica acima da lista quando há nomes novos. O atalho do torneio em andamento vai para o topo do painel, e a prévia sempre mostra a Mesa 1. O painel é empilhado do topo, com 16px entre os itens.
- Relógio LCD (`torneio/interface/componentes/RelogioLcd.tsx`): um componente só, com as variantes normal, mini e tela cheia, e o tempo sempre derivado de `iniciadoEm` (logica/relogio.ts), nunca acumulado em `setInterval`. Cores pelos tokens `--lcd-*` dos dois temas. No PC o visor inicia e pausa. No celular o toque no visor abre a tela cheia (com Wake Lock por `manterTelaAcesa`, fechar por X, Esc ou deslize para baixo) e o ▶ é um botão próprio. A mini (44px, abaixo do cabeçalho preso) aparece quando o visor sai da tela, por IntersectionObserver. Últimos 5 min em tom de alerta. No zero, alarme e vibração uma vez e "Tempo esgotado". O +5 mostra "+5:00" por 1,2 s. `role="timer"` e `aria-live` só a cada minuto e nos últimos 10 s.
- Card de mesa compacto (rodada do Torneio no PC): grade `repeat(auto-fill, minmax(300px, 1fr))`, uma linha de 40px por jogador com o vento num selo de 26px (o kanji, ou o ícone de pessoa sem vento) e o nome. Os pontos e a colocação ficam na linha. O rodapé de ações fica no pé do card. Na mesa finalizada, o Corrigir é um botão discreto à direita, porque a pontuação já está nas linhas. Com 10 mesas ou mais, aparecem a busca por jogador (destaca a mesa e rola até ela) e o filtro por status. Painel a partir de 1280px (relógio, Qualidade fixa com os confrontos repetidos, progresso). Entre 1024 e 1279 o painel é uma faixa no topo. Selo do lugar: o vento (東南西北) quando o formato sorteia ventos. Sem vento sorteado, o número do lugar (1 a 4), porque mostrar 東南西北 seria dizer um vento que ninguém sorteou (decisão de 29/11/2026). A Qualidade fixa não tem "Ver detalhes". O título da rodada no PC é texto simples (nome · Rodada N · data), sem a faixa roxa.
- Bloco de evento no Histórico (`HistoricoAgrupado`, PC com ordem por data): dias com `h2` preso no topo ("Hoje", "Ontem" ou a data). No dia, um bloco por torneio (troféu, nome, as rodadas como subseções `h4`, a mais recente primeiro) ou por encontro do clube, e partida avulsa como card solto. Grade `repeat(auto-fill, minmax(360px, 1fr))` com `dense`. O bloco ocupa `span` igual ao número de mesas da maior rodada, limitado às colunas que cabem (ResizeObserver), e as mesas dentro dele usam a mesma quantidade de colunas. Card compacto (`CardMesa compacto`): "Mesa N" e só a hora, 4 linhas (colocação, apelido com o nome inteiro no `title`, pontos alinhados à direita em fonte tabular) e o Detalhes no rodapé. Ações no hover e no `:focus-within`. Blocos recolhidos no `armazenamentoSessao`. Em 1920px cabem cerca de 8 mesas por tela, contra 4 na grade antiga de 2 colunas.
- Mesa desenhada (Registrar partida finalizada no PC, branch `layout-desktop`; a grade 2×2 da branch `layout-desktop-2x2` é a alternativa em avaliação): superfície quadrada `--mesa: clamp(380px, min(58vh, largura que sobra), 640px)`, com feltro sutil (`--primario` a 7% sobre `--superficie`), raio de 48px e borda de 1px, e a soma com o status no centro. Os lugares (45% × 26% do lado) ficam encostados nos lados, metade para fora: 東 embaixo, 南 à direita, 西 em cima e 北 à esquerda, visão de quem está no Leste. É uma grade só em `.fin-tela`, com `display: contents` em assentos, rodapé e ícones, então o DOM e o foco seguem Leste, Sul, Oeste, Norte e o painel. Os botões do rodapé são posicionados pelo ícone (`:has(.fa-…)`), porque mudam conforme o registro. Painel empilhado do topo: regras (Editar dentro do card), Limpar · Salvar, Registrar e a dica do PC (`tapHintPc`/`swapHintPc`, sem botão direito). Entre 1024 e 1279px o painel desce para baixo da mesa. A folha de pontos continua sendo a forma de lançar. O "⋯" (e o botão direito) abre Trocar jogador / Limpar assento.
