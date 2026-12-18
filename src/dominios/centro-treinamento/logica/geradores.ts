import { pedrasQueCompletam } from '@/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'
import {
  shantenChiitoitsu,
  shantenContagem,
  shantenKokushi,
  shantenPadrao,
} from '@/dominios/analisador-descarte/logica/shanten'
import type {
  Dificuldade,
  FormaMaisProxima,
  PedrasTreino,
  PerguntaEsperas,
  PerguntaShanten,
  OpcaoTreinoDescarte,
  PerguntaDescarte,
  PerguntaUkeire,
} from './tipos'

/**
 * Mãos do Treino, montadas na hora com a mesma construção do
 * `scripts/gerar_desafios.py` (mão completa, depois tira e põe pedras). O
 * sorteio vem de `aleatorio`, `Math.random` por padrão (os testes passam outro).
 */
export type Aleatorio = () => number

const HONRAS = 27
const NAIPES = 'mpsz'

const sortearAte = (aleatorio: Aleatorio, limite: number) => Math.floor(aleatorio() * limite)
const sortearDe = <T>(aleatorio: Aleatorio, lista: readonly T[]) => lista[sortearAte(aleatorio, lista.length)]

/** Um grupo (sequência ou trinca) que ainda cabe na mão, ou null depois de 50 tentativas. */
function sortearGrupo(aleatorio: Aleatorio, contagem: number[], naipes: number[], honras: boolean): number[] | null {
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    if (honras && aleatorio() < 0.18) {
      const honra = HONRAS + sortearAte(aleatorio, 7)
      if (contagem[honra] <= 1) return [honra, honra, honra]
      continue
    }
    const base = 9 * sortearDe(aleatorio, naipes)
    let grupo: number[]
    if (aleatorio() < 0.7) {
      const inicio = base + sortearAte(aleatorio, 7)
      grupo = [inicio, inicio + 1, inicio + 2]
    } else {
      const pedra = base + sortearAte(aleatorio, 9)
      grupo = [pedra, pedra, pedra]
    }
    const cabe = grupo.every((pedra) => contagem[pedra] + grupo.filter((outra) => outra === pedra).length <= 4)
    if (cabe) return grupo
  }
  return null
}

/** Naipes (0 man, 1 pin, 2 sou) e honras que os ajustes deixam usar. */
function naipesPermitidos(pedras: PedrasTreino) {
  return { naipes: pedras === 'doisNaipes' ? [0, 1] : [0, 1, 2], honras: pedras === 'todas' }
}

/** Pedras (0 a 33) que podem entrar na mão com estes ajustes. */
export function pedrasPermitidas(pedras: PedrasTreino): number[] {
  const { naipes, honras } = naipesPermitidos(pedras)
  return Array.from({ length: TOTAL_TIPOS }, (_, pedra) => pedra).filter((pedra) =>
    pedra >= HONRAS ? honras : naipes.includes(Math.floor(pedra / 9)),
  )
}

/** Naipes (0 a 2) que aparecem na mão. */
function naipesUsados(contagem: number[]): number[] {
  return [0, 1, 2].filter((naipe) => contagem.slice(naipe * 9, naipe * 9 + 9).some((quantidade) => quantidade > 0))
}

const temHonra = (contagem: number[]) => contagem.slice(HONRAS).some((quantidade) => quantidade > 0)

/** A mão só usa pedras que os ajustes deixam (sem honras, só man e pin ou um naipe só). */
export function cabeNasPedras(contagem: number[], pedras: PedrasTreino): boolean {
  if (pedras === 'umNaipe') return !temHonra(contagem) && naipesUsados(contagem).length === 1
  const permitidas = new Set(pedrasPermitidas(pedras))
  return contagem.every((quantidade, pedra) => quantidade === 0 || permitidas.has(pedra))
}

/** Naipes e honras de uma mão. */
export interface Estilo {
  naipes: number[]
  honras: boolean
}

/**
 * Cada mão sorteia o próprio estilo, para nenhuma sair parecida com a anterior
 * (pedido do usuário em 03/12/2026, no lugar de Fácil, Médio e Difícil): um
 * naipe só, como o Simples do mjlab, dois naipes ou todos, com ou sem honras.
 */
export function sortearEstilo(aleatorio: Aleatorio, pedras: PedrasTreino): Estilo {
  const permitidos = naipesPermitidos(pedras)
  const sorte = aleatorio()
  if (pedras === 'umNaipe' || sorte < 0.3) {
    return { naipes: [sortearDe(aleatorio, permitidos.naipes)], honras: permitidos.honras && aleatorio() < 0.35 }
  }
  if (sorte < 0.6 && permitidos.naipes.length === 3) {
    const fora = sortearAte(aleatorio, 3)
    return { naipes: [0, 1, 2].filter((naipe) => naipe !== fora), honras: permitidos.honras && aleatorio() < 0.5 }
  }
  return { naipes: permitidos.naipes, honras: permitidos.honras && aleatorio() < 0.8 }
}

/** Pedras (0 a 33) do estilo. */
function pedrasDoEstilo({ naipes, honras }: Estilo): number[] {
  return Array.from({ length: TOTAL_TIPOS }, (_, pedra) => pedra).filter((pedra) =>
    pedra >= HONRAS ? honras : naipes.includes(Math.floor(pedra / 9)),
  )
}

/** Mão completa de 14 pedras (4 grupos e um par), em contagem de 34 posições. */
export function maoCompleta(aleatorio: Aleatorio, estilo: Estilo): number[] {
  const { naipes, honras } = estilo
  for (;;) {
    const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
    let montou = true
    for (let grupo = 0; grupo < 4 && montou; grupo++) {
      const pedras = sortearGrupo(aleatorio, contagem, naipes, honras)
      if (!pedras) montou = false
      else for (const pedra of pedras) contagem[pedra]++
    }
    if (!montou) continue
    const pares = pedrasDoEstilo(estilo).filter((pedra) => contagem[pedra] <= 2)
    if (pares.length === 0) continue
    contagem[sortearDe(aleatorio, pares)] += 2
    return contagem
  }
}

/** Sete pares diferentes (Chiitoitsu completo), quando o estilo tem pedras para isso. */
function maoDePares(aleatorio: Aleatorio, estilo: Estilo): number[] | null {
  const pedras = [...pedrasDoEstilo(estilo)]
  if (pedras.length < 7) return null
  const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
  for (let par = 0; par < 7; par++) {
    const [pedra] = pedras.splice(sortearAte(aleatorio, pedras.length), 1)
    contagem[pedra] = 2
  }
  return contagem
}

/** Mão completa no estilo: às vezes sete pares, quase sempre 4 grupos e um par. */
export function maoDoEstilo(aleatorio: Aleatorio, estilo: Estilo, chanceDePares: number): number[] {
  return (aleatorio() < chanceDePares && maoDePares(aleatorio, estilo)) || maoCompleta(aleatorio, estilo)
}

function tirarPedras(aleatorio: Aleatorio, contagem: number[], quantas: number) {
  for (let vez = 0; vez < quantas; vez++) {
    const pedras = contagem.flatMap((quantidade, pedra) => Array<number>(quantidade).fill(pedra))
    contagem[sortearDe(aleatorio, pedras)]--
  }
}

function porPedras(aleatorio: Aleatorio, contagem: number[], quantas: number, permitidas: number[]) {
  for (let vez = 0; vez < quantas; vez++) {
    for (;;) {
      const pedra = sortearDe(aleatorio, permitidas)
      if (contagem[pedra] < 4) {
        contagem[pedra]++
        break
      }
    }
  }
}

/** Contagem em notação compacta, por naipe ("77888m12334s666z"). */
export function contagemEmMpsz(contagem: number[]): string {
  return [...NAIPES]
    .map((naipe, posicao) => {
      const numeros = contagem
        .slice(posicao * 9, posicao * 9 + 9)
        .flatMap((quantidade, indice) => Array<string>(quantidade).fill(String(indice + 1)))
        .join('')
      return numeros ? `${numeros}${naipe}` : ''
    })
    .join('')
}

/** A forma (padrão, Chiitoitsu ou Kokushi) que está mais perto de completar. */
export function formaMaisProxima(contagem: number[]): FormaMaisProxima {
  const padrao = shantenPadrao(contagem, 0)
  const chiitoitsu = shantenChiitoitsu(contagem)
  const kokushi = shantenKokushi(contagem)
  if (kokushi < padrao && kokushi < chiitoitsu) return 'kokushi'
  if (chiitoitsu < padrao) return 'chiitoitsu'
  return 'normal'
}

/** Fácil, médio ou difícil pelo shanten: 0 e 1 fácil, 2 médio, 3 e 4 difícil. Um naipe só sobe um nível. */
export function dificuldadeDoShanten(shanten: number, contagem: number[]): Dificuldade {
  const pelaDistancia: Dificuldade = shanten <= 1 ? 1 : shanten === 2 ? 2 : 3
  const umNaipe = !temHonra(contagem) && naipesUsados(contagem).length === 1
  return umNaipe ? (Math.min(3, pelaDistancia + 1) as Dificuldade) : pelaDistancia
}

/** Tentativas antes de sortear outro alvo: alguns quase não saem (um naipe só raramente passa de 2-shanten). */
const TENTATIVAS_POR_ALVO = 300

/** Contar shanten: 13 pedras, com o shanten sorteado de Tenpai a 4 e o estilo da mão também. */
export function gerarShanten(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaShanten {
  let alvo = sortearAte(aleatorio, 5)
  for (let tentativa = 1; ; tentativa++) {
    if (tentativa % TENTATIVAS_POR_ALVO === 0) alvo = sortearAte(aleatorio, 5)
    const estilo = sortearEstilo(aleatorio, pedras)
    const contagem = maoDoEstilo(aleatorio, estilo, 0.15)
    const trocas = 1 + sortearAte(aleatorio, alvo + 2)
    tirarPedras(aleatorio, contagem, trocas + 1)
    porPedras(aleatorio, contagem, trocas, pedrasDoEstilo(estilo))
    const shanten = shantenContagem(contagem, 0)
    if (shanten !== alvo) continue
    return {
      tipo: 'shanten',
      dificuldade: dificuldadeDoShanten(shanten, contagem),
      mao: contagemEmMpsz(contagem),
      resposta: shanten,
      forma: formaMaisProxima(contagem),
    }
  }
}

/**
 * Dificuldade de uma mão em tenpai pelas esperas: três ou mais esperas, ou duas
 * com 8 pedras ou mais num naipe, é difícil. Duas com 6 ou mais num naipe é média.
 */
export function dificuldadeDasEsperas(esperas: number, contagem: number[]): Dificuldade {
  const maiorNaipe = Math.max(...[0, 9, 18].map((inicio) => contagem.slice(inicio, inicio + 9).reduce((soma, quantidade) => soma + quantidade, 0)))
  if (esperas >= 3 || (maiorNaipe >= 8 && esperas >= 2)) return 3
  if (esperas === 2) return maiorNaipe >= 6 ? 2 : 1
  return 1
}

/** Quantas esperas cada pergunta mira: uma, duas ou três a nove, para variar de verdade. */
const FAIXAS_DE_ESPERAS: [number, number][] = [
  [1, 1],
  [2, 2],
  [3, 9],
]

/** Esperas: 13 pedras em tenpai, com 1 a 9 esperas sorteadas e o estilo da mão também. */
export function gerarEsperas(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaEsperas {
  const sortearFaixa = () => {
    const sorte = aleatorio()
    return FAIXAS_DE_ESPERAS[sorte < 0.25 ? 0 : sorte < 0.6 ? 1 : 2]
  }
  let [minimo, maximo] = sortearFaixa()
  for (let tentativa = 1; ; tentativa++) {
    if (tentativa % TENTATIVAS_POR_ALVO === 0) [minimo, maximo] = sortearFaixa()
    const estilo = sortearEstilo(aleatorio, pedras)
    const contagem = maoDoEstilo(aleatorio, estilo, 0.1)
    tirarPedras(aleatorio, contagem, 1)
    const esperas = pedrasQueCompletam(contagem, 0)
    if (esperas.length < minimo || esperas.length > maximo) continue
    return {
      tipo: 'esperas',
      dificuldade: dificuldadeDasEsperas(esperas.length, contagem),
      mao: contagemEmMpsz(contagem),
      resposta: esperas.map(codigoPedra),
    }
  }
}

/** Pedras que baixam o shanten de 13 pedras e quantas restam de cada (4 menos as da mão), como o ukeire do motor.py. */
export function ukeireDaMao(contagem: number[]): { pedras: string[]; total: number } {
  const shanten = shantenContagem(contagem, 0)
  const pedras: string[] = []
  let total = 0
  for (let pedra = 0; pedra < TOTAL_TIPOS; pedra++) {
    if (contagem[pedra] >= 4) continue
    contagem[pedra]++
    if (shantenContagem(contagem, 0) < shanten) {
      pedras.push(codigoPedra(pedra))
      total += 5 - contagem[pedra]
    }
    contagem[pedra]--
  }
  return { pedras, total }
}

/** Dificuldade pelas pedras úteis diferentes (as faixas do banco de desafios): até 4 fácil, até 8 médio, 9 ou mais difícil. */
export function dificuldadeDoUkeire(tipos: number): Dificuldade {
  if (tipos <= 4) return 1
  return tipos <= 8 ? 2 : 3
}

/** Quantas pedras úteis diferentes cada pergunta mira: poucas, algumas ou muitas, para variar. */
const FAIXAS_DE_UKEIRE: [number, number][] = [
  [1, 4],
  [5, 8],
  [9, 34],
]

/** Pedras úteis: 13 pedras em 1-shanten, com a quantidade de pedras úteis e o estilo da mão sorteados. */
export function gerarUkeire(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaUkeire {
  let [minimo, maximo] = sortearDe(aleatorio, FAIXAS_DE_UKEIRE)
  for (let tentativa = 1; ; tentativa++) {
    if (tentativa % TENTATIVAS_POR_ALVO === 0) [minimo, maximo] = sortearDe(aleatorio, FAIXAS_DE_UKEIRE)
    const estilo = sortearEstilo(aleatorio, pedras)
    const contagem = maoDoEstilo(aleatorio, estilo, 0.1)
    tirarPedras(aleatorio, contagem, 2)
    porPedras(aleatorio, contagem, 1, pedrasDoEstilo(estilo))
    if (shantenContagem(contagem, 0) !== 1) continue
    const uteis = ukeireDaMao(contagem)
    if (uteis.pedras.length < minimo || uteis.pedras.length > maximo) continue
    return {
      tipo: 'ukeire',
      dificuldade: dificuldadeDoUkeire(uteis.pedras.length),
      mao: contagemEmMpsz(contagem),
      resposta: uteis.pedras,
      total: uteis.total,
    }
  }
}

/** Cada descarte possível da mão de 14, do melhor (menor shanten, mais pedras úteis) ao pior. */
export function opcoesDeDescarte(contagem: number[]): OpcaoTreinoDescarte[] {
  const opcoes: OpcaoTreinoDescarte[] = []
  for (let pedra = 0; pedra < TOTAL_TIPOS; pedra++) {
    if (contagem[pedra] === 0) continue
    contagem[pedra]--
    opcoes.push({ pedra: codigoPedra(pedra), shanten: shantenContagem(contagem, 0), total: ukeireDaMao(contagem).total })
    contagem[pedra]++
  }
  return opcoes.sort((uma, outra) => uma.shanten - outra.shanten || outra.total - uma.total)
}

/** Até quantas pedras úteis a menos que a melhor um descarte de mesmo shanten ainda é aceitável. */
export const FOLGA_ACEITAVEL = 2

/** As melhores (empatadas no topo) e as aceitáveis (mesmo shanten, até 2 pedras úteis a menos). */
export function classificarDescartes(opcoes: OpcaoTreinoDescarte[]) {
  const [melhor] = opcoes
  const mesmoShanten = opcoes.filter(({ shanten }) => shanten === melhor.shanten)
  return {
    melhores: mesmoShanten.filter(({ total }) => total === melhor.total).map(({ pedra }) => pedra),
    aceitaveis: mesmoShanten
      .filter(({ total }) => total < melhor.total && melhor.total - total <= FOLGA_ACEITAVEL)
      .map(({ pedra }) => pedra),
  }
}

/**
 * Dificuldade pela distância entre a melhor e a primeira que não é melhor nem
 * aceitável (as margens do banco de desafios): shanten pior ou 8 pedras úteis
 * a menos é fácil, 4 a 7 é médio, menos que isso é difícil.
 */
export function dificuldadeDoDescarte(opcoes: OpcaoTreinoDescarte[]): Dificuldade {
  const [melhor] = opcoes
  const { melhores, aceitaveis } = classificarDescartes(opcoes)
  const seguinte = opcoes.find(({ pedra }) => !melhores.includes(pedra) && !aceitaveis.includes(pedra))
  if (!seguinte || seguinte.shanten > melhor.shanten) return 1
  const distancia = melhor.total - seguinte.total
  if (distancia >= 8) return 1
  return distancia >= 4 ? 2 : 3
}

export function perguntaDeDescarte(
  tipo: PerguntaDescarte['tipo'],
  contagem: number[],
  aleatorio: Aleatorio = Math.random,
): PerguntaDescarte {
  const opcoes = opcoesDeDescarte(contagem)
  const { melhores, aceitaveis } = classificarDescartes(opcoes)
  const pedras = contagem.flatMap((quantidade, pedra) => Array<number>(quantidade).fill(pedra))
  return {
    tipo,
    dificuldade: dificuldadeDoDescarte(opcoes),
    mao: contagemEmMpsz(contagem),
    compra: codigoPedra(sortearDe(aleatorio, pedras)),
    resposta: melhores,
    aceitaveis,
    opcoes,
  }
}

/** Mão de 14 pedras a 1 ou 2 shanten (mais pedras trocadas que na de 13), no estilo sorteado. */
function maoDeQuatorze(aleatorio: Aleatorio, pedras: PedrasTreino): number[] {
  const estilo = sortearEstilo(aleatorio, pedras)
  const contagem = maoDoEstilo(aleatorio, estilo, 0.1)
  const trocas = 2 + sortearAte(aleatorio, 2)
  tirarPedras(aleatorio, contagem, trocas)
  porPedras(aleatorio, contagem, trocas, pedrasDoEstilo(estilo))
  return contagem
}

/** Melhor descarte: 14 pedras a 1 ou 2 shanten, com no máximo duas melhores e a dificuldade sorteada. */
export function gerarDescarte(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaDescarte {
  let alvo = 1 + sortearAte(aleatorio, 3)
  for (let tentativa = 1; ; tentativa++) {
    if (tentativa % TENTATIVAS_POR_ALVO === 0) alvo = 1 + sortearAte(aleatorio, 3)
    const contagem = maoDeQuatorze(aleatorio, pedras)
    const shanten = shantenContagem(contagem, 0)
    if (shanten < 1 || shanten > 2) continue
    const pergunta = perguntaDeDescarte('descarte', contagem, aleatorio)
    if (pergunta.resposta.length > 2 || pergunta.dificuldade !== alvo) continue
    return pergunta
  }
}

/**
 * Descarte iishanten: 14 pedras em que pelo menos três descartes diferentes
 * mantêm o 1-shanten, e a escolha é a que aceita mais pedras.
 */
export function gerarDescarteIishanten(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaDescarte {
  let alvo = 1 + sortearAte(aleatorio, 3)
  for (let tentativa = 1; ; tentativa++) {
    if (tentativa % TENTATIVAS_POR_ALVO === 0) alvo = 1 + sortearAte(aleatorio, 3)
    const contagem = maoDeQuatorze(aleatorio, pedras)
    if (shantenContagem(contagem, 0) !== 1) continue
    const pergunta = perguntaDeDescarte('descarteIishanten', contagem, aleatorio)
    const mantem = pergunta.opcoes.filter(({ shanten }) => shanten === 1).length
    if (mantem < 3 || pergunta.resposta.length > 2 || pergunta.dificuldade !== alvo) continue
    return pergunta
  }
}
