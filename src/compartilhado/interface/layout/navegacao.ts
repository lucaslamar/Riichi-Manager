/**
 * Ordem da navegação: os itens da barra inferior e, depois, os do menu. Essa é
 * também a ordem dos gestos de deslizar. 'aprender' é o hub do Aprender, de onde o guia abre
 * por cima. As outras telas ficam no Mais (e na sidebar). Idioma e os ajustes do app ficam na
 * engrenagem de cada tela; a tela Ajustes (com o Sobre e o Instalar) fica só no menu, fora do
 * carrossel e da barra (pedido do usuário em 05/12/2026). O Sorteador de Ventos e os dados são
 * subitens do Centerpiece. A calculadora por MPSZ fica no nível das calculadoras, logo depois delas. O Mais lista todas as telas, também as da barra.
 */
import type { TelaPrincipal } from '@/app/App'
import type { ModoJogo } from '@/compartilhado/modo-jogo/tipos'

export type DestinoTela = TelaPrincipal
export type DestinoNavegacao = DestinoTela | 'idioma'

interface ItemNavegacao {
  destino: DestinoNavegacao
  chave: string
  icone: string
  /** Rótulo curto da barra inferior, onde o nome completo seria cortado. */
  chaveCurta?: string
  /** Rótulo da barra no celular, onde seis itens dividem a largura. */
  chaveMinima?: string
}

/** Barra inferior, com o Mais no fim. O app abre na Calculadora, o 3º item. */
export const ITENS_BARRA: readonly ItemNavegacao[] = [
  { destino: 'perfil', chave: 'menu.profile', icone: 'fa-circle-user' },
  { destino: 'aprender', chave: 'menu.learn', icone: 'fa-graduation-cap' },
  {
    destino: 'calculadora',
    chave: 'menu.handCalculator',
    icone: 'um-pin',
    chaveCurta: 'menu.handCalculatorShort',
    chaveMinima: 'menu.handCalculatorMini',
  },
  {
    destino: 'calculadoraRapida',
    chave: 'menu.quickCalculator',
    icone: 'palito-riichi',
    chaveCurta: 'menu.quickCalculatorShort',
    chaveMinima: 'menu.quickCalculatorMini',
  },
  // Partidas com pontos, histórico, jogadores e ranking (o simples fica no Centerpiece).
  { destino: 'partidas', chave: 'menu.matches', icone: 'fa-gamepad', chaveCurta: 'menu.matchesShort' },
]

/** Telas que só aparecem no Mais e na sidebar. */
const ITENS_SO_NO_MENU: readonly ItemNavegacao[] = [
  // Ranking logo depois de Partida: abre direto na lista, com Jogadores no cabeçalho.
  { destino: 'ranking', chave: 'menu.ranking', icone: 'fa-ranking-star' },
  { destino: 'centerpiece', chave: 'menu.centerpiece', icone: 'centerpiece', chaveCurta: 'menu.centerpieceShort' },
  { destino: 'regras', chave: 'menu.rules', icone: 'fa-gear', chaveCurta: 'menu.rulesShort' },
]

/** Só no menu: não entram no carrossel nem na barra. As Configurações já estão na engrenagem de cada tela. */
const FORA_DO_CARROSSEL: ReadonlySet<DestinoNavegacao> = new Set(['regras'])

/** Atalhos do Centerpiece no menu: o que também abre de dentro dele. */
export type AtalhoCenterpiece = 'sorteador' | 'dados' | 'mpsz'

interface SubitemAtalho {
  atalho: AtalhoCenterpiece
  chave: string
  icone: string
}

export const SUBITENS_CENTERPIECE: readonly SubitemAtalho[] = [
  { atalho: 'sorteador', chave: 'menu.windDraw', icone: 'chapeu-helice' },
  { atalho: 'dados', chave: 'match.dice.roll', icone: 'fa-dice' },
]

/**
 * A calculadora por MPSZ fica no menu no mesmo nível das calculadoras, logo depois da
 * Calculadora de Han e Fu (pedido do usuário em 08/12/2026). No MCR, que não tem Han e Fu,
 * fica depois da Calculadora de Mão.
 */
export const ITEM_MPSZ: SubitemAtalho = { atalho: 'mpsz', chave: 'match.win.byNotation', icone: 'fa-keyboard' }

/** Telas de dentro da Mesa partida e do Ranking que o menu lateral abre direto. */
export type SubtelaPartida =
  | 'setup'
  | 'torneio'
  | 'listaClube'
  | 'andamento'
  | 'historico'
  | 'registrarFinalizada'
  | 'jogadores'

/** Itens do menu que têm subitens: as abas do módulo de partidas. */
export type DestinoComSubitens = 'partidas' | 'ranking'

interface SubitemNavegacao {
  tela: SubtelaPartida
  chave: string
  icone: string
}

/** Subitens no menu lateral: os da Mesa partida na ordem dos cards da tela. */
export const SUBITENS_NAVEGACAO: Record<DestinoComSubitens, readonly SubitemNavegacao[]> = {
  partidas: [
  { tela: 'setup', chave: 'match.home.newGame', icone: 'fa-plus' },
  { tela: 'torneio', chave: 'tournament.title', icone: 'fa-trophy' },
  { tela: 'listaClube', chave: 'match.home.clubTitle', icone: 'fa-table-cells-large' },
  { tela: 'andamento', chave: 'match.home.inProgress', icone: 'fa-hourglass-half' },
  { tela: 'historico', chave: 'match.home.history', icone: 'fa-clock-rotate-left' },
  { tela: 'registrarFinalizada', chave: 'match.manual.title', icone: 'fa-clipboard-check' },
  ],
  ranking: [
    { tela: 'jogadores', chave: 'players.title', icone: 'fa-user-plus' },
    { tela: 'registrarFinalizada', chave: 'match.manual.title', icone: 'fa-clipboard-check' },
  ],
}

/** Menu lateral (Mais e sidebar): as telas da barra e, depois, as do menu. */
export const ITENS_NAVEGACAO: readonly ItemNavegacao[] = [...ITENS_BARRA, ...ITENS_SO_NO_MENU]

const ordemDos = (itens: readonly ItemNavegacao[]): DestinoTela[] =>
  itens.flatMap(({ destino }) => (destino === 'idioma' ? [] : [destino]))

const doCarrossel = (itens: readonly ItemNavegacao[]) =>
  itens.filter((item) => !FORA_DO_CARROSSEL.has(item.destino))

/** Carrossel ao deslizar: a ordem do menu (Partida, Ranking, Centerpiece), sem as Configurações. Depois da última, volta ao Perfil. */
const CARROSSEL = doCarrossel(ITENS_NAVEGACAO)

/**
 * Telas que não existem no modo Chinês (MCR): Han e Fu (o MCR não tem fu) e
 * Partidas (pontuação Riichi). Centerpiece, Ranking e Tutorial mostram o MCR.
 */
const OCULTAS_NO_MCR: ReadonlySet<DestinoNavegacao> = new Set([
  'calculadoraRapida',
  'partidas',
])

/** Telas que só existem no modo Chinês. */
const SO_NO_MCR: ReadonlySet<DestinoNavegacao> = new Set(['placarMcr'])

interface NavegacaoDoModo {
  barra: readonly ItemNavegacao[]
  itens: readonly ItemNavegacao[]
  carrossel: readonly ItemNavegacao[]
  ordem: readonly DestinoTela[]
}

const NAVEGACAO_RIICHI: NavegacaoDoModo = {
  barra: ITENS_BARRA,
  itens: ITENS_NAVEGACAO,
  carrossel: CARROSSEL,
  ordem: ordemDos(CARROSSEL),
}

/** No MCR, a Calculadora de Mão é a chinesa, no mesmo lugar da japonesa. */
const paraMcr = (item: ItemNavegacao): ItemNavegacao =>
  item.destino === 'calculadora' ? { ...item, chave: 'menu.handCalculatorChinese' } : item

/** Placar MCR: só os pontos, no lugar da Mesa partida do Riichi. */
const ITEM_PLACAR_MCR: ItemNavegacao = {
  destino: 'placarMcr',
  chave: 'menu.scoreMcr',
  icone: 'fa-gamepad',
  chaveCurta: 'menu.scoreMcrShort',
}

/** Sem as telas do Riichi e com o Placar logo depois da Calculadora, onde ficaria a Partida. */
const doMcr = (itens: readonly ItemNavegacao[]) => {
  const semRiichi = itens.filter((item) => !OCULTAS_NO_MCR.has(item.destino)).map(paraMcr)
  const posicao = semRiichi.findIndex((item) => item.destino === 'calculadora') + 1
  return [...semRiichi.slice(0, posicao), ITEM_PLACAR_MCR, ...semRiichi.slice(posicao)]
}

const ITENS_NAVEGACAO_MCR = doMcr(ITENS_NAVEGACAO)
const CARROSSEL_MCR = doCarrossel(ITENS_NAVEGACAO_MCR)

const NAVEGACAO_MCR: NavegacaoDoModo = {
  barra: doMcr(ITENS_BARRA),
  itens: ITENS_NAVEGACAO_MCR,
  carrossel: CARROSSEL_MCR,
  ordem: ordemDos(CARROSSEL_MCR),
}

export function navegacaoDoModo(modo: ModoJogo): NavegacaoDoModo {
  return modo === 'mcr' ? NAVEGACAO_MCR : NAVEGACAO_RIICHI
}

/**
 * Numa tela do Mais (Ranking, Centerpiece...), a barra mostra os vizinhos dela
 * no carrossel, seguindo a ordem do menu e com ela no meio, para o deslize
 * bater com o que se vê (pedido do usuário em 04/12/2026). Nas telas da barra,
 * e nas que não estão no carrossel (Configurações, Sorteador), a barra fica a de sempre.
 */
export function barraDaTela(
  { barra, carrossel }: NavegacaoDoModo,
  tela: DestinoNavegacao,
): readonly ItemNavegacao[] {
  const indice = carrossel.findIndex((item) => item.destino === tela)
  if (indice < 0 || barra.some((item) => item.destino === tela)) return barra
  const antes = Math.floor(barra.length / 2)
  return barra.map((_, posicao) => carrossel[(indice - antes + posicao + carrossel.length) % carrossel.length])
}

export function telaExisteNoModo(destino: DestinoNavegacao, modo: ModoJogo): boolean {
  return modo === 'riichi' ? !SO_NO_MCR.has(destino) : !OCULTAS_NO_MCR.has(destino)
}
