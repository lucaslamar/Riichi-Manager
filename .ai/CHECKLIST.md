# Checklist de alterações

- [ ] A mudança atende ao pedido e preserva regras e comportamentos existentes? Dúvidas de negócio foram esclarecidas com o usuário?
- [ ] A lógica, a interface, os adaptadores e a persistência respeitam suas responsabilidades e fronteiras?
- [ ] Os nomes são claros e consistentes? Há aninhamento, comentários ou abstrações desnecessários?
- [ ] Quando aplicável, foram considerados acessibilidade, privacidade, traduções, variantes e GitHub Pages?
- [ ] A mudança visível entrou no `changelog.md`? Sem versão, em "Não lançado". Ao subir a versão no `package.json`, o "Não lançado" virou a seção `## X.Y.Z - AAAA-MM-DD` no mesmo commit (cada versão com a sua seção)?
- [ ] Foram executados os testes específicos da área e verificações adequadas ao impacto? Consulte os scripts de `package.json`, incluindo `npm run typecheck`, `npm run lint`, `npm test` e `npm run build` quando aplicáveis.
- [ ] Os arquivos vivos afetados foram atualizados para refletir mudanças relevantes? As referências e informações conferem com o código?
- [ ] Foi informado ao usuário qualquer teste ou verificação que não pôde ser executado?

## Verificações por área

Escolha os testes conforme o impacto; os comandos completos estão em `package.json`.

- Partidas, ranking e clubes: `npm run test:partida`, `npm run test:ranking` e `npm run test:clube`.
- Torneios e formatos: `npm run test:torneio` e `npm run test:formatos`.
- Sorteio e grade: `npm run test:formatos` (8, 12, 16 e Sanma de 9), `npm run test:sorteio-temporada` (Brasileirão: noite no mínimo e temporada mais equilibrada), `npm run test:grades` (todas as grades All Leste de 8 a 172: cada um uma vez por rodada e uma vez em cada vento, duplas repetidas no mínimo, tempo) e `npm run test:clube`. Ao refazer as grades prontas, rode `npm run gerar:grades` e depois `npm run test:grades`. Ao mexer na busca, meça o tempo de 8 a 172 jogadores: no PC ficou abaixo de 100 ms por rodada.
- Ranking do torneio: `npm run test:torneio` (setas, confirmação e placares MCR convertidos). Confira as cores das setas no navegador.
- Distância para o pódio e relatórios da disputa: `npm run test:distancia-podio`. No navegador, leia o QR da imagem gerada (jsqr) e confira os dois temas.
- Premiação: `npm run test:premiacao`. WO, remontagem e atraso: `npm run test:wo`, e confira que o WO não entra no histórico nem no Ranking geral.
- Folha de pontos: `npm run test:expressao-pontos`, e no navegador Enter depois de tocar numa tecla, Enter para abrir a folha e toque no visor.
- Viradas, estatísticas, W.O. no meio e salvar para continuar: `npm run test:viradas`, `test:forma`, `test:estatisticas`, `test:saida` e `test:partida-pausada`. No navegador, confira a folha de pontos com W.O. em 360×640 e 375×548.
- Navegação: a barra mostra Perfil, Aprender, Calculadora, Han e Fu, Partida e Mais, e o app abre na Calculadora. Em 320px nenhum rótulo é cortado. Centerpiece, Ranking, Sorteador e Ajustes abrem pelo Mais. Confira o modo Chinês (Perfil, Aprender, Calculadora, Placar e Mais) e o Tab pela barra, com `aria-current` no item ativo. O Aprender abre o hub (Tutorial, Quiz e Treino em breve): o Tutorial abre o livro e o X do livro volta ao hub, nos dois modos.
- Perfil, XP e ranks: `npm run test:perfil` e `npm run test:xp`. No navegador, com módulos já concluídos, o XP retroativo entra uma vez só e sem aviso. Concluir um módulo do Tutorial soma 5 XP só na primeira vez, e a subida de rank mostra o aviso por cima do livro. O Tutorial não tem quiz (`npm run test:livro`): o índice não lista quiz, a última página do módulo leva à capa do próximo e marca o módulo como concluído. No navegador, com o localStorage limpo, o app abre na Calculadora sem pergunta, a pergunta do nome aparece no primeiro acesso ao Perfil e não volta (Começar e Depois), o lápis troca o nome e o progresso do Tutorial (`riichi-manager-aprender-a-jogar`) continua igual.
- Conquistas e arquivo de progresso: `npm run test:conquistas`. No navegador, concluir um módulo ganha Primeiro passo com a data, e a conquista continua depois de recarregar. Com um jogador escolhido em "Quem é você nas partidas?" (no Editar do Perfil, depois do Clube), as partidas antigas destravam sem aviso e com a data de cada partida. Finalizar uma partida nova em que o "eu" ganhou mostra "Conquista desbloqueada", e uma mão montada na calculadora destrava os seus Yaku. A tela do jogador no Ranking não tem mais o botão "Este sou eu", e o "Ir para o Perfil" da comparação abre o Perfil. Finalizar um placar do MCR com o "eu" ganha Mesa chinesa, calcular uma mão válida na calculadora do MCR ganha Calculadora chinesa, baixar a imagem da mão ganha Foto da mão e compartilhar ganha também Nas redes. Exportar (ícone ao lado do lápis) baixa o .json. Importar mostra a confirmação, troca nome, XP, conquistas e Tutorial e deixa `riichi-progresso-antes-de-importar` com o que havia. Um backup de partidas ou um arquivo qualquer é recusado com o motivo.
- Identidade e foto do Perfil: `npm run test:perfil` e `npm run test:jogadores`. No navegador, o lápis abre nome, apelido, clube e os nicks nos sites. Com apelido, ele vira o título e o nome e o clube vão para baixo. Os nicks preenchidos aparecem no cartão "Nicks nos sites". Tocar no avatar abre as fotos, e tocar numa troca e fecha. Confira a pedra, o tarô, um animal, a bandeira e o logo do CMC no círculo, nos temas claro e escuro. No cadastro de jogadores, os nicks salvam e aparecem na tela do jogador.
- Toda tarefa: registre no `.ai` regras, mudanças de UX, ideias adiadas e inspirações, sem dados de pessoas reais.
- Variantes e yakus locais: `npm run test:sanma` e `npm run test:yakus-locais`.
- Modo Chinês (motor de fan e pagamento MCR): `npm run test:fan-mcr` (inclui os 81 fan do guia do CMC), `npm run test:placar-mcr` e `npm run test:tutorial-mcr`. Ao mexer em componente compartilhado, confira o Riichi no navegador e procure termos do Riichi nas telas do MCR. Regra nova no Tutorial sem base no guia do CMC entra em [REFERENCIAS-MCR.md](REFERENCIAS-MCR.md).
- Persistência e backup: `npm run test:armazenamento` e `npm run test:backup`.
- Traduções e tema: `npm run test:i18n` e `npm run test:tema`.
- iPad: teste em 820×1030 (Chrome no iPad, o piso de altura) e confira que toda ação principal aparece inteira. Rode `npm run test:ipad`: o iPad mini e o Pro 13 precisam bater pixel a pixel com as capturas de referência. Mudou de propósito? Atualize com `npx playwright test --update-snapshots` e diga no commit.
- iPad e PC: confira 678×1024, 820×1180, 1024×768, 1024×1366, 1032×1376, 1376×1032, 1180×820, 1280×650, 1440×900 e 1920×1080. No Torneio, no Clube e no Ranking, use lista cheia e role até o fim.
- Interface: quando aplicável, siga [DESIGN.md](DESIGN.md) e confira layouts mobile e desktop, navegação por teclado e acessibilidade; para offline, valide o build, pois o service worker não roda no desenvolvimento.
- Texto novo do Tutorial ou do Guia de bolso: escrito do zero, sem frase de fonte externa (ver [REFERENCES.md](REFERENCES.md)). Rode `npm run test:guia` e `npm run test:i18n`.
- Testar no celular pela rede: `npm run dev:celular` (HTTPS com certificado local, necessário para câmera e Web Share) e abra no celular o endereço `Network` 192.168.x.x da rede Wi-Fi (não o de adaptador virtual, como 192.168.56.x). Aceite o aviso do certificado uma vez. Se não abrir, libere o Node no Firewall do Windows para rede privada.
- Compartilhar a mão: no iPhone (Safari) e no Android (Chrome), câmera, captura e Compartilhar para os Stories e o WhatsApp. Leia o QR do Story com outro celular, no tema claro e no escuro. Salve a imagem e poste da galeria nos Stories (9:16, sem corte). No PC sem câmera, galeria e download. Negue a permissão (aviso e galeria). Foto da galeria com rotação EXIF. Yakuman, mão aberta com chamadas e resultado MCR. Muitos yaku (+N) e nome comprido. Troque o layout várias vezes e compartilhe. Feche no meio da câmera: volta ao Resultado com a câmera desligada. No navegador do PC, leia o QR com jsqr na imagem inteira e reduzida à metade.

## Analisador de descarte

- `npm run test:analisador`: a mão do brief (6m 99m 444p 577p 45s 666s, 1-shanten, descarta 6m), mão completa sem recomendação, Chiitoitsu, Kokushi, mão aberta sem as duas, as cinco formas de espera e a múltipla, pedras visíveis, furiten, Hon'itsu, Tan'yao, Toitoi aberto com chi, prioridade Valor, 1-shanten e 2-shanten perfeitos e o tempo por análise. Os casos do `motor.py` (passo 01 das specs) lidos por `parseMao`: 699m444577p45666s é 1-shanten e descarta 6m, 11123m456p789s55z espera 1m, 4m e 5z, e 1112345678999p tem 9 esperas.
- Não regressão da Calculadora de Mão: `npm run test:furiten`, `test:batida`, `test:yakus-locais` e `test:chiitoitsu-quatro`, e no navegador o fluxo completo (Ron/Tsumo, dora, riichi, Finalizar mão). O selo Sai substitui o da Compra quando a recomendada é a própria compra. Com mão completa nada do analisador aparece. Com 13 pedras aparece só a linha de shanten.
- Pedras no texto: `npm run test:notacao` confere os tokens e as mãos do `quiz-riichi.json`.
- Ao mexer no ranking, meça o tempo: a primeira análise do dia é a mais lenta (cache vazio).

## Treino

- `npm run test:treino`: geradores com semente (mãos válidas, resposta igual ao motor, faixa da dificuldade, sem mão repetida na sessão) e XP (2 × dificuldade, uma vez por acerto, 150 por dia, +10 no 10 de 10). Modo novo: some o gerador ao teste com as mesmas checagens.
- No navegador (celular de 320 e 375px): Aprender → Treino abre a trilha, a dificuldade troca, o modo pronto abre a sessão e os outros não. Responder mostra a correção com o XP, Próxima avança e a 10ª leva ao resultado. O XP entra no Perfil e para no limite do dia. "Ver no Guia" abre o Guia de bolso no bloco Esperas. A seta e o deslize voltam um nível. No modo Chinês, o cartão Treino continua "Em breve".
- Não regressão do progresso: o Treino só escreve XP pelo `ganharXp`, sem chave própria no localStorage.
