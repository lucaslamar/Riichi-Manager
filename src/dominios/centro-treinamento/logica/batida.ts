import { parseMao } from '@/compartilhado/mahjong/notacao'
import {
  calcularHanFu,
  calcularPatamarHanFu,
  fuValidos,
} from '@/compartilhado/mahjong/pontuacao/calculadora-han-fu'
import { configuracaoPadrao } from '@/compartilhado/mahjong/pontuacao/configuracao'
import type { ResultadoMao } from '@/compartilhado/mahjong/pontuacao/resultado'
import { calcularMao } from '@/dominios/calculadora-mao/logica/calculo-mao'
import type { Mao, VentoMao } from '@/dominios/calculadora-mao/logica/tipos'
import {
  cabeNasPedras,
  contagemEmMpsz,
  maoDoEstilo,
  sortearEstilo,
  type Aleatorio,
} from './geradores'
import type {
  Batida,
  Dificuldade,
  OpcaoPontos,
  Pagamento,
  PedrasTreino,
  PerguntaDosYaku,
  PerguntaPontos,
  RespostaPontos,
  RespostaYaku,
} from './tipos'

/**
 * Mãos prontas do Yaku e dos Pontos: a mão sai como as outras do Treino (estilo
 * sorteado) e o resultado vem do motor da Calculadora de Mão, só lendo dele.
 */

/** A batida no formato do motor da Calculadora (mão fechada, sem honba de bônus nem Ippatsu). */
export function maoDaCalculadora(batida: Batida): Mao {
  const pedras = parseMao(batida.mao)
  return {
    pedras,
    melds: [],
    indiceAgari: pedras.lastIndexOf(batida.pedraVencedora),
    agariMeld: null,
    agari: batida.vitoria,
    dora: [batida.indicadorDora],
    uradora: batida.indicadorUra ? [batida.indicadorUra] : [],
    descartes: [],
    doraManual: 0,
    uradoraManual: 0,
    honba: batida.honba,
    riichi: batida.riichi ? { duplo: false, ippatsu: false } : null,
    bencao: false,
    ultimaPedra: false,
    kan: false,
    ventoRodada: batida.ventoRodada[0] as VentoMao,
    ventoAssento: batida.ventoAssento[0] as VentoMao,
  }
}

export function resultadoDaBatida(batida: Batida): ResultadoMao {
  return calcularMao(maoDaCalculadora(batida), configuracaoPadrao)
}

export const ehOya = (batida: Batida) => batida.ventoAssento === '1z'

/** O que cada um paga na batida, pelo resultado do motor. */
export function pagamentoDoResultado(resultado: ResultadoMao, oya: boolean): Pagamento {
  if (resultado.agari === 'ron') return { ron: resultado.pontos.total }
  if (resultado.agari !== 'tsumo') throw new Error('mão sem batida')
  return oya ? { todos: resultado.pontos.oya.ko } : { ko: resultado.pontos.ko.ko, oya: resultado.pontos.ko.oya }
}

/** Pedra que o indicador aponta (9 → 1, ventos em roda, dragões em roda). */
export function doraDoIndicador(indicador: string): string {
  const numero = indicador[0] === '0' ? 5 : Number(indicador[0])
  const naipe = indicador[1]
  if (naipe !== 'z') return `${numero === 9 ? 1 : numero + 1}${naipe}`
  if (numero <= 4) return `${numero === 4 ? 1 : numero + 1}z`
  return `${numero === 7 ? 5 : numero + 1}z`
}

const semAka = (pedra: string) => (pedra[0] === '0' ? `5${pedra[1]}` : pedra)

/** Dora, Ura-dora (só com Riichi) e Aka dora da mão, cada um à parte. */
export function dorasDaBatida(batida: Batida): { dora: number; ura: number; aka: number } {
  const pedras = parseMao(batida.mao)
  const quantas = (indicador: string | null) =>
    indicador ? pedras.filter((pedra) => semAka(pedra) === doraDoIndicador(indicador)).length : 0
  return {
    dora: quantas(batida.indicadorDora),
    ura: batida.riichi ? quantas(batida.indicadorUra) : 0,
    aka: pedras.filter((pedra) => pedra[0] === '0').length,
  }
}

/** Id do motor de cada dora, para o nome em cada idioma. */
export const NOME_DA_DORA = { dora: 'Dora', ura: 'Uradora', aka: 'Akadora' } as const

const NOMES_DAS_DORAS = new Set(['Dora', 'Dora manual', 'Uradora', 'Akadora'])

/** Yaku que a pessoa marca: os do motor, sem as doras (essas são contadas à parte). */
export function yakuSemDoras(resultado: ResultadoMao): string[] {
  return resultado.yaku.map(([nome]) => nome).filter((nome) => !NOMES_DAS_DORAS.has(nome))
}

const sortearAte = (aleatorio: Aleatorio, limite: number) => Math.floor(aleatorio() * limite)
const sortearDe = <T>(aleatorio: Aleatorio, lista: readonly T[]) => lista[sortearAte(aleatorio, lista.length)]

/** Indicador que ainda cabe: no máximo 4 de cada pedra, contando a mão e o outro indicador. */
function sortearIndicador(aleatorio: Aleatorio, contagem: number[], ocupado: string | null): string {
  for (;;) {
    const posicao = sortearAte(aleatorio, 34)
    const pedra = `${(posicao % 9) + 1}${'mpsz'[Math.floor(posicao / 9)]}`
    if (contagem[posicao] + (ocupado === pedra ? 1 : 0) < 4) return pedra
  }
}

/** Troca um 5 da mão pelo 5 vermelho (um por naipe, como nas pedras do jogo). */
function comAka(mpsz: string, aleatorio: Aleatorio): string {
  const naipes = (mpsz.match(/\d+[mps]/g) ?? []).filter((grupo) => grupo.includes('5'))
  if (naipes.length === 0) return mpsz
  const grupo = sortearDe(aleatorio, naipes)
  return mpsz.replace(grupo, grupo.replace('5', '0'))
}

export interface BatidaCalculada {
  batida: Batida
  resultado: ResultadoMao
}

/**
 * Mão pronta com contexto sorteado: ron ou tsumo, ventos, Riichi às vezes (sempre
 * que a mão não tem outro Yaku), indicadores, às vezes um 5 vermelho e às vezes
 * honba e varetas de Riichi na mesa (decisão do usuário em 03/12/2026). O honba
 * entra no pagamento, as varetas só aparecem. Fica de fora mão de Yakuman e de 13
 * han ou mais.
 */
export function gerarBatida(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): BatidaCalculada {
  for (;;) {
    const contagem = maoDoEstilo(aleatorio, sortearEstilo(aleatorio, pedras), 0.08)
    if (!cabeNasPedras(contagem, pedras)) continue
    const mao = aleatorio() < 0.3 ? comAka(contagemEmMpsz(contagem), aleatorio) : contagemEmMpsz(contagem)
    const indicadorDora = sortearIndicador(aleatorio, contagem, null)
    const batida: Batida = {
      mao,
      pedraVencedora: sortearDe(aleatorio, parseMao(mao)),
      vitoria: aleatorio() < 0.5 ? 'tsumo' : 'ron',
      ventoRodada: aleatorio() < 0.7 ? '1z' : '2z',
      ventoAssento: `${1 + sortearAte(aleatorio, 4)}z`,
      riichi: aleatorio() < 0.6,
      indicadorDora,
      indicadorUra: null,
      honba: aleatorio() < 0.3 ? 1 + sortearAte(aleatorio, 3) : 0,
      varetas: aleatorio() < 0.2 ? 1 + sortearAte(aleatorio, 2) : 0,
    }
    let resultado = resultadoDaBatida(batida)
    if (resultado.semYaku && !batida.riichi) {
      batida.riichi = true
      resultado = resultadoDaBatida(batida)
    }
    if (batida.riichi) {
      batida.indicadorUra = sortearIndicador(aleatorio, contagem, indicadorDora)
      resultado = resultadoDaBatida(batida)
    }
    if (resultado.agari === null || resultado.semYaku || resultado.yakuman > 0 || resultado.han >= 13) continue
    return { batida, resultado }
  }
}

/** Yaku da lista, na ordem de estudo. Os 5 primeiros sempre aparecem (os que mais se confundem). */
export const YAKU_DA_LISTA = [
  'Riichi',
  'Menzen Tsumo',
  'Pinfu',
  'Tanyao',
  'Iipeikou',
  'Yakuhai Haku',
  'Yakuhai Hatsu',
  'Yakuhai Chun',
  'Bakaze Ton',
  'Bakaze Nan',
  'Jikaze Ton',
  'Jikaze Nan',
  'Jikaze Sha',
  'Jikaze Pei',
  'Chiitoitsu',
  'Toitoi',
  'San Ankou',
  'Sanshoku Doujun',
  'Ittsu',
  'Chanta',
  'Junchan',
  'Honitsu',
  'Chinitsu',
  'Ryanpeikou',
  'Honroutou',
  'Shousangen',
  'Sanshoku Doukou',
]

const SEMPRE_NA_LISTA = 5
const ITENS_DA_LISTA = 9

/** Os Yaku da mão e parecidos, até 9 itens, na ordem de estudo. */
export function opcoesDeYaku(aleatorio: Aleatorio, certos: string[]): string[] {
  const escolhidos = new Set([...YAKU_DA_LISTA.slice(0, SEMPRE_NA_LISTA), ...certos])
  const resto = YAKU_DA_LISTA.filter((nome) => !escolhidos.has(nome))
  while (escolhidos.size < ITENS_DA_LISTA && resto.length > 0) {
    escolhidos.add(resto.splice(sortearAte(aleatorio, resto.length), 1)[0])
  }
  const naOrdem = YAKU_DA_LISTA.filter((nome) => escolhidos.has(nome))
  return [...naOrdem, ...[...escolhidos].filter((nome) => !YAKU_DA_LISTA.includes(nome))]
}

/** Yaku do motor com o han de cada um, sem as doras (a correção mostra as doras contadas à parte). */
const yakuComHan = (resultado: ResultadoMao): [string, number][] =>
  resultado.yaku.filter(([nome]) => !NOMES_DAS_DORAS.has(nome)).map(([nome, han]) => [nome, han])

/** A etapa dos Yaku: a lista para marcar e a resposta (os Yaku sem as doras, e as doras somadas). */
export function perguntaDosYaku({ batida, resultado }: BatidaCalculada, aleatorio: Aleatorio): PerguntaDosYaku {
  const certos = yakuSemDoras(resultado)
  const doras = dorasDaBatida(batida)
  return { opcoes: opcoesDeYaku(aleatorio, certos), resposta: { yaku: certos, doras: doras.dora + doras.ura + doras.aka } }
}

/** Todos os Yaku marcados e só eles, e as doras contadas certas. */
export function yakuCertos(certa: RespostaYaku, dada: RespostaYaku): boolean {
  const marcados = new Set(dada.yaku)
  return marcados.size === new Set(certa.yaku).size && certa.yaku.every((nome) => marcados.has(nome)) && certa.doras === dada.doras
}

/** Cada honba vale 300 no ron e 100 de cada um no tsumo. */
const VALOR_DO_HONBA = 300

/** O valor de um han e fu para quem bateu (dealer ou não), do jeito que bateu, com o honba. */
export function opcaoDePontos(
  han: number,
  fu: number,
  vitoria: Batida['vitoria'],
  oya: boolean,
  honba = 0,
): OpcaoPontos {
  const pontos = calcularHanFu(han, fu, configuracaoPadrao)
  const { nome } = calcularPatamarHanFu(han, fu, configuracaoPadrao)
  const ron = honba * VALOR_DO_HONBA
  const cada = ron / 3
  const pagamento: Pagamento =
    vitoria === 'ron'
      ? { ron: (oya ? pontos.ronOya : pontos.ronKo) + ron }
      : oya
        ? { todos: pontos.tsumoOya + cada }
        : { ko: pontos.tsumoKo + cada, oya: pontos.tsumoOya + cada }
  return { han, fu, limite: nome, pagamento }
}

/** Fu de cada han na tabela (acima de 4 han o fu não muda o valor). */
function fuDoHan(han: number, vitoria: Batida['vitoria']): number[] {
  return fuValidos(vitoria).get(han) ?? [30]
}

const OPCOES_DE_PONTOS = 4

/**
 * 4 valores: o certo e os vizinhos na tabela (han e fu mais perto, até 12 han),
 * cada um com um pagamento diferente, na ordem do menor para o maior.
 */
export function opcoesDePontos(
  aleatorio: Aleatorio,
  certa: OpcaoPontos,
  vitoria: Batida['vitoria'],
  oya: boolean,
  honba = 0,
): OpcaoPontos[] {
  const chave = (opcao: OpcaoPontos) => JSON.stringify(opcao.pagamento)
  const vizinhas = Array.from({ length: 12 }, (_, posicao) => posicao + 1)
    .flatMap((han) => fuDoHan(han, vitoria).map((fu) => opcaoDePontos(han, fu, vitoria, oya, honba)))
    .map((opcao) => ({
      opcao,
      distancia: Math.abs(opcao.han - certa.han) * 2 + Math.abs(opcao.fu - certa.fu) / 10 + aleatorio() * 2,
    }))
    .sort((uma, outra) => uma.distancia - outra.distancia)
  const escolhidas = new Map([[chave(certa), certa]])
  for (const { opcao } of vizinhas) {
    if (escolhidas.size === OPCOES_DE_PONTOS) break
    if (!escolhidas.has(chave(opcao))) escolhidas.set(chave(opcao), opcao)
  }
  return [...escolhidas.values()].sort((uma, outra) => totalDoPagamento(uma.pagamento) - totalDoPagamento(outra.pagamento))
}

export function totalDoPagamento(pagamento: Pagamento): number {
  if ('ron' in pagamento) return pagamento.ron
  if ('todos' in pagamento) return pagamento.todos * 3
  return pagamento.ko * 2 + pagamento.oya
}

/** Fácil quando é patamar (Mangan e acima), médio no ron, difícil no tsumo. */
export function dificuldadeDosPontos(limite: string | null, vitoria: Batida['vitoria']): Dificuldade {
  if (limite) return 1
  return vitoria === 'ron' ? 2 : 3
}

export function perguntaDePontos(calculada: BatidaCalculada, aleatorio: Aleatorio): PerguntaPontos {
  const { batida, resultado } = calculada
  const yaku = perguntaDosYaku(calculada, aleatorio)
  const oya = ehOya(batida)
  const certa: OpcaoPontos = {
    han: resultado.han,
    fu: resultado.fu,
    limite: resultado.nome ?? null,
    pagamento: pagamentoDoResultado(resultado, oya),
  }
  const opcoes = opcoesDePontos(aleatorio, certa, batida.vitoria, oya, batida.honba)
  return {
    tipo: 'pontos',
    dificuldade: dificuldadeDosPontos(certa.limite, batida.vitoria),
    mao: batida.mao,
    batida,
    resposta: opcoes.indexOf(certa),
    opcoes,
    yaku,
    yakuComHan: yakuComHan(resultado),
    han: certa.han,
    fu: certa.fu,
    limite: certa.limite,
    fuDetalhes: resultado.fuDetalhes.map(({ tipo, descricao, fu, pedras, semPedra }) => ({
      tipo,
      descricao,
      fu,
      ...(pedras ? { pedras } : {}),
      ...(semPedra ? { semPedra } : {}),
    })),
  }
}

/** Yaku da mão com o han de cada um, e as doras que a mão tem (Dora, Ura-dora e Aka dora). */
export function linhasDaCorrecao(pergunta: PerguntaPontos): [string, number][] {
  const doras = dorasDaBatida(pergunta.batida)
  return [
    ...pergunta.yakuComHan,
    ...(Object.keys(NOME_DA_DORA) as (keyof typeof NOME_DA_DORA)[])
      .filter((dora) => doras[dora] > 0)
      .map((dora): [string, number] => [NOME_DA_DORA[dora], doras[dora]]),
  ]
}

/** Han do stepper do Calcular pontos: 1 a 13. */
export const HAN_DO_TREINO = 13

/** Fu do stepper: só os que existem. */
export const FU_DO_TREINO = [20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110]

/** Do Mangan (5 han) para cima o fu não conta. */
export const HAN_DO_MANGAN = 5

/** Patamar de cada han a partir de 5, para o rótulo do stepper. */
export function patamarDoHan(han: number): string | null {
  if (han >= 13) return 'Yakuman'
  if (han >= 11) return 'Sanbaiman'
  if (han >= 8) return 'Baiman'
  if (han >= 6) return 'Haneman'
  return han >= HAN_DO_MANGAN ? 'Mangan' : null
}

export interface CorrecaoHanFu {
  pontos: number
  hanCerto: boolean
  /** null quando o fu não conta (a mão certa é Mangan ou mais). */
  fuCerto: boolean | null
}

/**
 * Pontos da etapa do han e fu (pedido do usuário em 03/12/2026): só o han ou só o
 * fu valem 1, os dois valem 3. Do Mangan para cima o fu não conta e o han certo
 * já vale os 3.
 */
export function corrigirHanFu(pergunta: PerguntaPontos, han: number, fu: number | null): CorrecaoHanFu {
  const hanCerto = han === pergunta.han
  if (pergunta.han >= HAN_DO_MANGAN) return { pontos: hanCerto ? 3 : 0, hanCerto, fuCerto: null }
  const fuCerto = fu === pergunta.fu
  return { pontos: hanCerto && fuCerto ? 3 : hanCerto || fuCerto ? 1 : 0, hanCerto, fuCerto }
}

/** Os Yaku e as doras certos valem 2 (decisão do usuário em 03/12/2026). */
export const PONTOS_DOS_YAKU = 2

/** A pontuação certa vale 2. */
export const PONTOS_DA_PONTUACAO = 2

/** No máximo 7 por mão: 2 dos Yaku, 3 do han e fu e 2 da pontuação. */
export const PONTOS_POR_MAO = 7

export function pontosDaResposta(pergunta: PerguntaPontos, resposta: RespostaPontos): number {
  const yaku = yakuCertos(pergunta.yaku.resposta, resposta.yaku) ? PONTOS_DOS_YAKU : 0
  const pontuacao = resposta.opcao === pergunta.resposta ? PONTOS_DA_PONTUACAO : 0
  return yaku + corrigirHanFu(pergunta, resposta.han, resposta.fu).pontos + pontuacao
}

export function gerarPontos(aleatorio: Aleatorio = Math.random, pedras: PedrasTreino = 'todas'): PerguntaPontos {
  return perguntaDePontos(gerarBatida(aleatorio, pedras), aleatorio)
}
