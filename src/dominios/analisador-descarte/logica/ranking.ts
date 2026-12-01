import { shantenAlvo, type ContextoAlvo } from './alvos'
import { classificarEspera } from './esperas'
import { contar, indicePedra, TOTAL_TIPOS } from './pedras'
import { shantenContagem } from './shanten'
import { segurancaContra } from './seguranca'
import type { EntradaAnalise, OpcaoDescarte, Pedra, ResultadoAnalise, MotivoDescarte, Espera } from './tipos'
import { analisarUmShanten, doisShantenPerfeito, ukeireDe } from './ukeire'

/** Quantas opções do topo ganham as contas mais caras (2-shanten perfeito, melhoria). */
const TOPO = 5
/** No modo Valor, cada dora, aka ou par de valor descartado pesa como 4 pedras a menos. */
const PESO_VALOR = 4
/** Pedras de melhoria só desempatam perto do tenpai (a conta é cara). */
const LIMITE_MELHORIA = 1

interface Candidata {
  opcao: OpcaoDescarte
  indice: number
  qualidade: number
  penalidade: number
  /** Com um alvo de yaku: shanten e ukeire pela eficiência pura, para desempatar. */
  eficiencia: number
  /** Pior ranque de segurança contra quem tem descarte marcado (maior = mais segura). */
  seguranca: number
  /** Quanto a pedra pesa no seu bloco (cinco blocos): menor sai primeiro. */
  forca: number
  melhoria?: number
}

/** Entre um 5 comum e um aka, sai o comum. */
function pedraParaDescartar(mao: Pedra[], indice: number): Pedra {
  const iguais = mao.filter((pedra) => indicePedra(pedra) === indice)
  return iguais.find((pedra) => pedra[0] !== '0') ?? iguais[0]
}

function penalidadeDeValor(pedra: Pedra, contagem: number[], entrada: EntradaAnalise): number {
  const indice = indicePedra(pedra)
  let penalidade = 0
  if (pedra[0] === '0') penalidade++
  if (entrada.doras.some((dora) => indicePedra(dora) === indice)) penalidade++
  if (contagem[indice] >= 2 && entrada.pedrasValor.some((valor) => indicePedra(valor) === indice)) penalidade++
  return penalidade
}

/**
 * Valor de uma pedra solta (pedido do usuário): 3 a 7 > 2 e 8 > 1 e 9 > honras.
 * Exportado para ordenar as isoladas da mão longe do tenpai.
 */
export function valorDaPedra(indice: number): number {
  if (indice >= 27) return 0
  const numero = (indice % 9) + 1
  if (numero === 1 || numero === 9) return 1
  if (numero === 2 || numero === 8) return 2
  return 3
}

/**
 * Método dos cinco blocos (Riichi Book 1, cap. 2) e as prioridades de bloco do
 * usuário, para o último desempate. Quanto maior, mais a pedra vale ficar:
 * - perto (até duas casas) de dora ou aka;
 * - parte de um ryanmen > de um ryankan (246) > de um kanchan do meio (35, 46,
 *   57) > de um kanchan da ponta (13, 24, 68, 79);
 * - parte de um par quando a mão tem 1, 2 ou 4+ pares (2 pares > 1 par e 4 pares
 *   > 3 pares: com 3 pares, um deles é o que sobra);
 * - e, por fim, o valor da pedra solta (3 a 7 > 2 e 8 > 1 e 9 > honras).
 */
export function forcaNoBloco(contagem: number[], indice: number, valiosas: Set<number>): number {
  let forca = valorDaPedra(indice)
  const pares = contagem.filter((quantidade) => quantidade >= 2).length
  if (contagem[indice] === 2) forca += pares === 3 ? 1 : 10
  if (indice >= 27) return forca

  const numero = (indice % 9) + 1
  const tem = (outro: number) => outro >= 1 && outro <= 9 && contagem[indice + outro - numero] > 0
  const naMesmaCasa = (outra: number) => Math.floor(outra / 9) === Math.floor(indice / 9)
  if ([...valiosas].some((outra) => outra !== indice && naMesmaCasa(outra) && Math.abs(outra - indice) <= 2)) forca += 30

  const ryanmen = (tem(numero - 1) && numero - 1 >= 2 && numero <= 8) || (tem(numero + 1) && numero >= 2 && numero + 1 <= 8)
  const ryankan =
    (tem(numero - 2) && tem(numero + 2)) || (tem(numero + 2) && tem(numero + 4)) || (tem(numero - 2) && tem(numero - 4))
  const kanchanDoMeio = (baixa: number) => baixa >= 3 && baixa <= 5
  const kanchan = [numero - 2, numero].filter((baixa) => tem(baixa) && tem(baixa + 2))
  // Degraus de 4: o tipo de bloco decide antes do valor da pedra (0 a 3).
  if (ryanmen) forca += 20
  else if (ryankan) forca += 16
  else if (kanchan.some(kanchanDoMeio)) forca += 12
  else if (kanchan.length > 0) forca += 8
  return forca
}

/**
 * Espera única (tanki, kanchan, penchan): Riichi Book 1, cap. 5. As melhores são
 * honras, depois terminais, 2 e 8, 3 e 7, e por último 4, 5 e 6, que os outros
 * seguram. Fica abaixo de 1, que é a espera boa.
 */
function qualidadeEsperaUnica(espera?: Espera): number {
  if (!espera || espera.pedras.length !== 1) return 0
  const [pedra] = espera.pedras
  if (pedra[1] === 'z') return 0.4
  const distancia = Math.abs(Number(pedra[0]) - 5)
  return distancia >= 4 ? 0.3 : distancia === 3 ? 0.2 : distancia === 2 ? 0.1 : 0
}

/** Só muda a forma uma pedra até duas casas de outra do mesmo naipe (ou honra repetida). */
function perto(contagem: number[], indice: number): boolean {
  if (indice >= 27) return contagem[indice] > 0
  const inicio = indice - (indice % 9)
  for (let vizinha = Math.max(inicio, indice - 2); vizinha <= Math.min(inicio + 8, indice + 2); vizinha++) {
    if (contagem[vizinha] > 0) return true
  }
  return false
}

/** Pedras que não baixam o shanten mas aumentam o ukeire do melhor descarte seguinte. */
function pedrasDeMelhoria(contagem: number[], contexto: ContextoAlvo, shanten: number, totalAtual: number, visiveis: number[], sanma?: boolean): number {
  let melhoria = 0
  for (let compra = 0; compra < TOTAL_TIPOS; compra++) {
    if (contagem[compra] >= 4 || !perto(contagem, compra)) continue
    contagem[compra]++
    if (shantenAlvo(contagem, contexto).shanten >= shanten) {
      let melhor = 0
      for (let descarte = 0; descarte < TOTAL_TIPOS; descarte++) {
        if (contagem[descarte] === 0 || descarte === compra) continue
        contagem[descarte]--
        if (shantenAlvo(contagem, contexto).shanten === shanten) {
          const total = ukeireDe(contagem, contexto, shanten, visiveis, sanma).reduce((soma, pedra) => soma + pedra.restantes, 0)
          melhor = Math.max(melhor, total)
        }
        contagem[descarte]++
      }
      if (melhor > totalAtual) melhoria += Math.max(0, 4 - visiveis[compra])
    }
    contagem[compra]--
  }
  return melhoria
}

function pontuacao(candidata: Candidata, entrada: EntradaAnalise): number {
  const peso = entrada.prioridade === 'valor' ? PESO_VALOR * candidata.penalidade : 0
  return candidata.opcao.totalUkeire - peso
}

/** Critérios em ordem; o primeiro que separa duas opções é o motivo da escolha. */
const CRITERIOS: [MotivoDescarte, (a: Candidata, b: Candidata, entrada: EntradaAnalise) => number][] = [
  ['avanca', (a, b) => a.opcao.shanten - b.opcao.shanten],
  ['aceita-mais', (a, b, entrada) => pontuacao(b, entrada) - pontuacao(a, entrada)],
  ['eficiencia', (a, b) => b.eficiencia - a.eficiencia],
  ['espera', (a, b) => b.qualidade - a.qualidade],
  ['melhoria', (a, b) => (b.melhoria ?? 0) - (a.melhoria ?? 0)],
  ['valor', (a, b) => a.penalidade - b.penalidade],
  ['seguranca', (a, b) => b.seguranca - a.seguranca],
  ['bloco', (a, b) => a.forca - b.forca],
]

function comparar(a: Candidata, b: Candidata, entrada: EntradaAnalise): number {
  for (const [, criterio] of CRITERIOS) {
    const diferenca = criterio(a, b, entrada)
    if (diferenca !== 0) return diferenca
  }
  return a.indice - b.indice
}

function motivoEntre(a: Candidata, b: Candidata | undefined, entrada: EntradaAnalise): MotivoDescarte | undefined {
  if (!b) return undefined
  return CRITERIOS.find(([, criterio]) => criterio(a, b, entrada) !== 0)?.[0]
}

/**
 * Ordena os descartes: menor shanten, mais ukeire, melhor espera um passo à
 * frente, mais pedras de melhoria e, por fim, guardar dora e pares de valor.
 */
export function analisarDescartes(entrada: EntradaAnalise): ResultadoAnalise {
  const contagem = contar(entrada.mao)
  const nMelds = entrada.melds.length
  const sanma = entrada.sanma ?? false
  const visiveis = contar([
    ...entrada.mao,
    ...entrada.melds.flatMap((meld) => meld.pedras),
    ...entrada.indicadoresDora,
    ...entrada.descartesProprios,
    ...entrada.descartesOutros,
  ])
  const contexto: ContextoAlvo = { alvo: entrada.alvo, melds: entrada.melds, pedrasValor: entrada.pedrasValor }
  const genbutsus = (entrada.descartesPorJogador ?? []).filter((rio) => rio.length > 0).map((rio) => new Set(rio.map(indicePedra)))
  const foraDaMao = contar([
    ...entrada.melds.flatMap((meld) => meld.pedras),
    ...entrada.indicadoresDora,
    ...entrada.descartesProprios,
    ...entrada.descartesOutros,
  ])
  const segurancaDe = (pedra: Pedra) =>
    genbutsus.length === 0 ? 0 : Math.min(...genbutsus.map((genbutsu) => segurancaContra(pedra, genbutsu, foraDaMao, visiveis).nivel))
  const contextoEficiencia: ContextoAlvo = { ...contexto, alvo: 'eficiencia' }
  const shantenAtual = shantenContagem(contagem, nMelds)

  if (shantenAtual === -1) return { shantenAtual, opcoes: [], shantenEficiencia: -1 }

  const descartesProprios = new Set(entrada.descartesProprios.map(indicePedra))
  let shantenEficiencia = Number.POSITIVE_INFINITY
  const candidatas: Candidata[] = []
  const valiosas = new Set([
    ...entrada.doras.map(indicePedra),
    ...entrada.mao.filter((pedra) => pedra[0] === '0').map(indicePedra),
  ])

  for (let indice = 0; indice < TOTAL_TIPOS; indice++) {
    if (contagem[indice] === 0) continue
    const pedra = pedraParaDescartar(entrada.mao, indice)
    const penalidade = penalidadeDeValor(pedra, contagem, entrada)
    contagem[indice]--
    shantenEficiencia = Math.min(shantenEficiencia, shantenAlvo(contagem, contextoEficiencia).shanten)
    const { shanten, naipe, sequencia } = shantenAlvo(contagem, contexto)
    const ukeire = ukeireDe(contagem, contexto, shanten, visiveis, sanma)
    const opcao: OpcaoDescarte = {
      pedra,
      shanten,
      perfeito: false,
      ukeire,
      totalUkeire: ukeire.reduce((soma, pedra) => soma + pedra.restantes, 0),
      naipe,
      sequencia,
      avisos: [],
    }
    let qualidade = 0
    const shantenReal = shantenContagem(contagem, nMelds)
    const eficiencia =
      entrada.alvo === 'eficiencia'
        ? 0
        : -100 * shantenReal +
          ukeireDe(contagem, contextoEficiencia, shantenReal, visiveis, sanma).reduce((soma, pedra) => soma + pedra.restantes, 0)
    if (shantenReal === 0) {
      opcao.espera = classificarEspera(contagem, nMelds, sanma) ?? undefined
      qualidade = opcao.espera?.forma === 'ryanmen' || opcao.espera?.forma === 'multipla' ? 1 : qualidadeEsperaUnica(opcao.espera)
      if (opcao.espera?.pedras.some((pedra) => descartesProprios.has(indicePedra(pedra)))) opcao.avisos.push('furiten')
    } else if (shantenReal === 1) {
      const umShanten = analisarUmShanten(contagem, nMelds, visiveis, sanma)
      opcao.perfeito = umShanten.perfeito
      opcao.melhorEsperaPossivel = umShanten.melhorForma
      qualidade = umShanten.fracaoBoa
    }
    if (penalidade > 0 && (pedra[0] === '0' || entrada.doras.some((dora) => indicePedra(dora) === indice))) {
      opcao.avisos.push('descarta-dora')
    }
    contagem[indice]++
    candidatas.push({
      opcao,
      indice,
      qualidade,
      penalidade,
      eficiencia,
      seguranca: segurancaDe(pedra),
      forca: forcaNoBloco(contagem, indice, valiosas),
    })
  }

  candidatas.sort((a, b) => comparar(a, b, entrada))
  const topo = candidatas.slice(0, TOPO)
  for (const candidata of topo) {
    contagem[candidata.indice]--
    if (shantenContagem(contagem, nMelds) === 2) candidata.opcao.perfeito = doisShantenPerfeito(contagem, nMelds, sanma)
    const empatada = topo.some(
      (outra) =>
        outra !== candidata &&
        outra.opcao.shanten === candidata.opcao.shanten &&
        pontuacao(outra, entrada) === pontuacao(candidata, entrada) &&
        outra.qualidade === candidata.qualidade,
    )
    if (empatada && candidata.opcao.shanten <= LIMITE_MELHORIA) {
      candidata.melhoria = pedrasDeMelhoria(contagem, contexto, candidata.opcao.shanten, candidata.opcao.totalUkeire, visiveis, sanma)
    }
    contagem[candidata.indice]++
  }
  candidatas.sort((a, b) => comparar(a, b, entrada))

  const opcoes = candidatas.map((candidata) => candidata.opcao)
  return {
    shantenAtual: opcoes[0].shanten,
    opcoes,
    shantenEficiencia,
    motivo: motivoEntre(candidatas[0], candidatas[1], entrada),
    comparacaoAlvo:
      entrada.alvo === 'eficiencia'
        ? undefined
        : { alvo: entrada.alvo, naipe: opcoes[0].naipe, sequencia: opcoes[0].sequencia, shanten: opcoes[0].shanten },
  }
}

