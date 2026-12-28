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
- Valores de aposta sempre em Riichi Coin (RC), nunca em moeda real, e em inteiros de centésimos de RC, nunca em número quebrado. Formatação só na tela, com `formatarDinheiro` ("0,25 RC", espaço que não quebra). Conta de dinheiro mora em função pura de `src/dominios/apostas/logica`, testada sem React.
- Campo novo e opcional na partida (como `apostas`): ausente quer dizer o comportamento de antes, e a leitura passa por uma função que valida e descarta o valor que não dá para ler.

- Relatórios para compartilhar saem de funções puras que devolvem `Relatorio` (`src/compartilhado/relatorio`). Tela nova que compartilha cria uma função `relatorioDe…` em vez de montar imagem na interface.
- O sorteio mitigado (custos, ventos, tentativas) fica em `src/compartilhado/sorteio/`, usado pelo Torneio e pelo Clube. Não crie custo por formato nem por tela.
- Grade de torneio pronta ou construída: varie só por bijeção de jogadores e ordem de mesas e rodadas. Nunca permute assentos dentro da mesa, que é o que equilibra os ventos. Dados de grade são calculados por este app (`npm run gerar:grades`), não copiados de terceiros.
- Busca que roda no celular tem prazo em `performance.now()`, além do orçamento: o tempo do aparelho manda.
- Antes de oferecer "sortear de novo", confirme que o resultado pode mudar (sorteio, e não classificação ou grade pronta).
- Pedra citada em texto de conteúdo (quiz, explicação) vai como token `[3s]` e passa por `TextoComPedras`. Só vira pedra o token com naipe que existe (`[0m]` a `[9s]`, `[1z]` a `[7z]`). `[3]` sem naipe fica como texto. Mão inteira vai na notação compacta e passa por `FileiraPedras`.
- Conteúdo educativo (perguntas do Quiz, desafios) mora em arquivo JSON versionado em `public/`, lido com `import.meta.env.BASE_URL` e validado por uma função pura que deixa de fora o item com problema. Em `public/locales` ficam só os textos da tela.
- Dado novo no localStorage usa chave versionada (`riichi-perfil-v1`) e é lido por uma função pura que valida cada campo. Valor salvo que não dá para ler ganha uma cópia (`…-copia`) antes de ser trocado. Nunca apague nem reescreva o progresso de outro domínio: leia só. A exceção é uma ação pedida pela pessoa, como importar o progresso, e ela guarda antes uma cópia do que vai trocar.
- XP sempre por `ganharXp` com um `EventoXp` (fonte de `FONTES_XP` e uma chave estável, como o id da pergunta). Nunca some XP direto no perfil: o id do evento é o que impede contar duas vezes. Fonte nova entra em `FONTES_XP`, com `limiteDiario` quando der para repetir.
- Pergunta gerada na hora (Treino, e a reserva do Desafio do dia, com `aleatorioComSemente` da data) recebe o sorteio por parâmetro (`Aleatorio`, `Math.random` por padrão). O teste passa uma semente e confere a resposta contra o motor do analisador, nunca contra um número escrito à mão. Gerador novo segue a construção do `scripts/gerar_desafios.py`, para o Treino e o banco de desafios terem a mesma cara.
- Tela interna dentro de uma tela da barra (como a sessão do Treino no Aprender) troca de conteúdo pelo estado da tela de cima, com `TituloTela` e `aoVoltar`, e registra o deslize com `useVoltarPorDeslize` uma vez só, no componente da tela interna.
- Texto novo entra nos 7 idiomas: o `test:i18n` falha se faltar uma chave.
- Link que abre o app numa tela (como o Desafio Amigo) usa o hash (`#/rota?parametros`), que funciona no GitHub Pages sem servidor. O `App` lê ao montar e no `hashchange`, tira o hash com `history.replaceState` e passa o valor para a tela. Todo parâmetro passa por uma função pura que devolve o dado ou um código de erro, e cada erro tem uma frase amigável em `public/locales`. Nunca monte a tela direto com o que veio da URL.
- O glossário do Aprender usa `doGlossario(id)` sempre que o termo existe no Guia de bolso, para as duas telas dizerem a mesma coisa. Texto próprio só para termos que são só do guia (como Genbutsu e Suji).
- Altura de tela e de folha usa `dvh`, nunca `vh`: no iPad e no celular, `100vh` é maior que a área visível com a barra do navegador. Troque só em contêineres de tela e folhas, não em busca e troca global.
- Ação principal presa embaixo: `position: fixed` (ou `sticky`) com `bottom: var(--altura-barra-inferior)` e fundo sólido. Na faixa de iPad 11" a variável já soma a área segura. Fora dela, some `env(safe-area-inset-bottom)` uma vez só.
- Folha com conteúdo longo: cabeçalho fixo e corpo com `overflow-y: auto` e `overscroll-behavior: contain`, com altura máxima pela altura visível.
- Aviso passageiro (como o de instalar) fica acima da barra inferior e das dicas, nunca por cima de botão principal, e some quando uma folha abre.
- Tela nova na barra inferior entra em `ITENS_BARRA` (`navegacao.ts`) e a do menu em `ITENS_SO_NO_MENU`. A barra tem 5 telas mais o Mais: outra tela só com nova decisão do usuário.
- Consulta de mídia no código (`useMediaQuery`) é a mesma do CSS que ela acompanha, letra por letra. Se uma vale e a outra não, a tela fica sem título ou com dois.
- Ajuste de acessibilidade é aplicado em `html` ou `body` (`data-texto`, `data-daltonismo`, `data-avisos`, `.alto-contraste`, `.menos-movimento`, `.toque-ampliado`) pelo `PreferenciasProvider` e pelo `index.html`. O CSS lê dali. Animação feita em JavaScript pergunta a `movimentoReduzido()`.
- Aviso que some sozinho usa `agendarFimDoAviso` e o `BotaoFecharAviso`, para respeitar o Tempo dos avisos. Exceções: o aviso de furiten, que mostra a espera de alguém, e os relógios de vez, rodada e desafio.
- Correção para o texto maior entra em `estilos/tamanho-texto.css`, na faixa de tela em que quebrou.
- Ajuste para uma classe de iPad entra numa faixa de media query própria, que não alcance as referências travadas (iPad mini e Pro 13). Nada de detectar aparelho pelo navegador.

## Modos de jogo

- O layout é um só para todos os modos de jogo (Riichi, MCR e os que vierem, como o coreano). Cada modo troca só as regras, os cálculos e o conteúdo do guia e do tutorial. Melhorias de UX e design valem para todos os modos.
- Antes de criar uma tela para um modo, parametrize a do Riichi pelo `useModoJogo()` ou por props, com o conteúdo e as regras do modo. O Riichi deve continuar idêntico, conferido por testes e no navegador.
- Texto que muda com o modo é chave em `modo.<modo>` nos locales, não `if` de modo no JSX.
- Exemplos: o Guia de bolso (`ModalYakus`) e o Tutorial (`GuiaAprender`, com `conteudoGuia(idioma)` no Riichi e `criarConteudoMcr(t)` no MCR) são os mesmos nos dois modos. A Nova partida do placar MCR usa `CardAssento`, `sortearAssentos` e as classes `ptd-*` da Nova partida do Riichi.
- Hub de módulo (Partida, Placar MCR, Aprender): `TituloTela` com a engrenagem e a lista de cartões `ptd-cards` / `ptd-card-inicio`, importando `partida.css`. Cartão sem ação vira `disabled`, nunca some.

## Manutenção e refatoração

- Faça alterações incrementais e preserve o funcionamento existente.
- Refatore apenas o necessário para atender ao objetivo da tarefa, melhorar a clareza ou corrigir problemas diretamente relacionados.
- Evite misturar refatorações amplas com implementações de funcionalidades.
- Remova código obsoleto, imports não utilizados e trechos desnecessários quando estiverem diretamente relacionados à alteração.
- Priorize legibilidade e facilidade de manutenção em vez de otimizações prematuras.
- Considere que outras pessoas precisarão compreender, revisar e dar continuidade ao código.

Consulte [arquitetura](../docs/arquitetura.md), [fluxo da calculadora](../docs/calculadora-fluxo.md) e [acessibilidade](../docs/acessibilidade.md) para detalhes, conferindo o código quando necessário.

## Changelog e versão

- Toda mudança visível ao usuário entra no `changelog.md` no mesmo commit da mudança, sem esperar pedido. Em pt-BR, nas subseções Adicionado, Alterado, Corrigido e Removido, com o título em negrito e frases curtas.
- Enquanto a versão não sobe, as entradas ficam em `## Não lançado`, no topo.
- Ao subir a versão no `package.json` (e no `package-lock.json`), o `## Não lançado` vira `## X.Y.Z - AAAA-MM-DD` no mesmo commit. Cada versão tem a sua seção, inclusive as menores (7.12.1, 7.14.0…).
- Versão maior (8.0.0) para funcionalidade nova grande, como o modo de jogo (7.0.0) e o analisador de descarte (8.0.0). Menor (7.15.0) para o resto que muda o que o usuário vê. Correção (7.12.1) para ajustes e correções.
- O repositório é público: nada de nomes ou resultados de pessoas reais no changelog.

## Câmera e compartilhar arquivo

- Monte o arquivo antes do toque e chame `navigator.share` direto no toque, sem `await` antes: o iOS perde o gesto e não abre a folha. A prévia recompõe a imagem ao trocar o layout.
- Sempre desligue as faixas da câmera ao capturar, fechar, desmontar e quando o app vai para o segundo plano (`visibilitychange`).
- Imagens para compartilhar são desenhadas no Canvas 2D por funções que recebem tudo por argumento, sem html2canvas.

## Desktop (≥ 1024px com mouse)

Briefing do usuário de 29/11/2026. Os layouts de desktop valem com `(min-width: 1024px) and (orientation: landscape) and (hover: hover) and (pointer: fine)` (com a janela mais alta que larga, vale o layout em pé, desde a 8.33.0): o iPad deitado continua com o layout de toque e as capturas travadas não mudam. Abaixo de 1024px nada muda. A exceção é o relógio LCD, que também tem versão para celular.

- Painel lateral sticky: coluna de 360px à direita, `position: sticky; top: 24px`. O painel envolve o rodapé que já existe, e abaixo de 1024px fica com `display: contents`, então o celular segue igual. O que só existe no PC entra com `useMediaQuery` (nada de duplicar `id` ou controle).
- Relógio LCD (`torneio/interface/componentes/RelogioLcd.tsx`): um componente só, com as variantes normal, mini e tela cheia, e o tempo sempre derivado de `iniciadoEm` (logica/relogio.ts), nunca acumulado em `setInterval`. Cores pelos tokens `--lcd-*` dos dois temas. No PC o visor inicia e pausa. No celular o toque no visor abre a tela cheia (com Wake Lock por `manterTelaAcesa`, fechar por X, Esc ou deslize para baixo) e o ▶ é um botão próprio. A mini (44px, abaixo do cabeçalho preso) aparece quando o visor sai da tela, por IntersectionObserver. Últimos 5 min em tom de alerta. No zero, alarme e vibração uma vez e "Tempo esgotado". O +5 mostra "+5:00" por 1,2 s. `role="timer"` e `aria-live` só a cada minuto e nos últimos 10 s.

## Módulos fechados

- Funcionalidade nova consome módulo fechado (como a Calculadora de Mão) só para ler, por uma camada fina: props opcionais, um hook do domínio novo e estilo no CSS do domínio novo. Se precisar mudar estado, cálculo ou layout do módulo fechado, pare e pergunte ao usuário.
