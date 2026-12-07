import { formaDaPedra } from '@/dominios/analisador-descarte/logica/esperas'
import { contar, indicePedra } from '@/dominios/analisador-descarte/logica/pedras'
import type { Mao, Meld } from '@/dominios/calculadora-mao/logica/tipos'
import { gerarNotacao } from '@/dominios/calculadora-mao/logica/notacao'
import {
  ORDEM_PATAMAR,
  patamarDaMao,
  type Patamar,
} from '@/dominios/centerpiece/logica/resumoPartida'
import type { ResultadoMao } from '@/compartilhado/mahjong/pontuacao'

/**
 * Mãos salvas pelo botão "Salvar mão" do resultado da Calculadora de Mão do Riichi
 * (spec gamificacao.md Goal 7, passo 26). Guardam o resultado como foi mostrado,
 * só para ler: a calculadora não muda.
 */
export const LIMITE_MAOS_SALVAS = 50
/** A partir daqui, salvar avisa que a mais antiga vai sair. */
export const AVISO_MAOS_SALVAS = 45
export const TAMANHO_MAXIMO_NOTA = 80

export type TipoMaoSalva = 'real' | 'estudo'
export const TIPOS_MAO_SALVA: readonly TipoMaoSalva[] = ['real', 'estudo']

export const ESPERAS_MAO_SALVA = [
  'ryanmen',
  'kanchan',
  'penchan',
  'shanpon',
  'tanki',
  'outra',
] as const
export type EsperaMaoSalva = (typeof ESPERAS_MAO_SALVA)[number]

const TIPOS_MELD = ['chi', 'pon', 'kan', 'ankan'] as const
type TipoMeldSalvo = (typeof TIPOS_MELD)[number]

export interface MeldSalvo {
  tipo: TipoMeldSalvo
  /** Em MPSZ, como `123m` (o 5 vermelho é `0`). */
  pedras: string
}

export interface YakuSalvo {
  /** Nome interno do Yaku, como a calculadora mostra (`nomeYakuExibido` traduz). */
  nome: string
  han: number
  yakuman?: boolean
}

export interface MaoSalva {
  id: string
  /** Data ISO de quando foi salva. */
  data: string
  tipo: TipoMaoSalva
  /** Mão fechada sem a pedra da batida, em MPSZ. */
  pedras: string
  melds: MeldSalvo[]
  pedraVencedora: string
  vitoria: 'ron' | 'tsumo'
  /** Ventos em MPSZ (`1z` Leste a `4z` Norte). */
  ventoAssento: string
  ventoRodada: string
  riichi: boolean
  dora: number
  uraDora: number
  akaDora: number
  /** Sem as doras, que ficam nos campos próprios. */
  yaku: YakuSalvo[]
  han: number
  fu: number
  pontos: number
  limite?: Patamar
  espera: EsperaMaoSalva
  nota?: string
}

export interface EscolhaMaoSalva {
  tipo: TipoMaoSalva
  nota: string
}

const TIPO_DO_MELD: Record<Meld['tipo'], TipoMeldSalvo> = {
  chii: 'chi',
  pon: 'pon',
  kanAberto: 'kan',
  kanFechado: 'ankan',
}

/** Nomes da lista de Yaku que são doras: vão para os campos de dora, não para os Yaku. */
const DORAS: Record<string, 'dora' | 'uraDora' | 'akaDora'> = {
  Dora: 'dora',
  'Dora manual': 'dora',
  Nukidora: 'dora',
  Uradora: 'uraDora',
  Akadora: 'akaDora',
}
/** Han negativo do Eclipse: não é Yaku nem dora. */
const FORA_DOS_YAKU = new Set(['Sombra'])

const ehEspera = (texto: string): texto is EsperaMaoSalva =>
  (ESPERAS_MAO_SALVA as readonly string[]).includes(texto)

/** A pedra da batida dentro de uma chamada (ron que fecha um chi, pon ou kan). */
function esperaDaChamada(
  tipo: Meld['tipo'],
  pedras: readonly string[],
  batida: string,
): EsperaMaoSalva {
  if (tipo !== 'chii') return 'shanpon'
  const numeros = pedras.map((pedra) => indicePedra(pedra) % 9).sort((a, b) => a - b)
  const numero = indicePedra(batida) % 9
  if (numero === numeros[1]) return 'kanchan'
  const ponta = numero === numeros[0] ? numeros[2] : numeros[0]
  return ponta === 0 || ponta === 8 ? 'penchan' : 'ryanmen'
}

/**
 * A espera com que a mão bateu: a da conta de fu quando ela vale fu (kanchan,
 * penchan, tanki), senão a melhor forma da pedra da batida (ryanmen antes de shanpon).
 */
export function esperaDaMao(mao: Mao, resultado: ResultadoMao): EsperaMaoSalva {
  if (mao.agariMeld) {
    const meld = mao.melds[mao.agariMeld.indiceMeld]
    return meld ? esperaDaChamada(meld.tipo, meld.pedras, mao.agariMeld.pedra) : 'outra'
  }
  const daConta = resultado.fuDetalhes
    .map((detalhe) => /^fuDetails\.waits\.(\w+)$/.exec(detalhe.descricao)?.[1] ?? '')
    .find(ehEspera)
  if (daConta) return daConta
  const batida = mao.pedras[mao.indiceAgari]
  if (!batida) return 'outra'
  const forma = formaDaPedra(contar(mao.pedras), indicePedra(batida), mao.melds.length)
  return ehEspera(forma) ? forma : 'outra'
}

/** A mão salva do resultado mostrado (Riichi, sem chombo nem mão sem Yaku). */
export function maoSalvaDoResultado(
  mao: Mao,
  resultado: ResultadoMao,
  { tipo, nota }: EscolhaMaoSalva,
  agora: Date,
  id: string,
): MaoSalva {
  const batida = mao.agariMeld ? mao.agariMeld.pedra : (mao.pedras[mao.indiceAgari] ?? '')
  const fechadas = mao.agariMeld
    ? mao.pedras
    : mao.pedras.filter((_pedra, indice) => indice !== mao.indiceAgari)
  const doras = { dora: 0, uraDora: 0, akaDora: 0 }
  const yaku: YakuSalvo[] = []
  for (const [nome, han, ehYakuman] of resultado.yaku) {
    const campo = DORAS[nome]
    if (campo) doras[campo] += han
    else if (!FORA_DOS_YAKU.has(nome)) yaku.push({ nome, han, ...(ehYakuman && { yakuman: true }) })
  }
  const limite = patamarDaMao(resultado.han, resultado.fu, resultado.yakuman)
  const notaLimpa = nota.trim().replace(/\s+/g, ' ').slice(0, TAMANHO_MAXIMO_NOTA)
  return {
    id,
    data: agora.toISOString(),
    tipo,
    pedras: gerarNotacao(fechadas),
    melds: mao.melds.map((meld) => ({
      tipo: TIPO_DO_MELD[meld.tipo],
      pedras: gerarNotacao(meld.pedras),
    })),
    pedraVencedora: batida,
    vitoria: mao.agari,
    ventoAssento: `${mao.ventoAssento}z`,
    ventoRodada: `${mao.ventoRodada}z`,
    riichi: mao.riichi !== null,
    ...doras,
    yaku,
    han: resultado.han,
    fu: resultado.fu,
    pontos: resultado.agari ? resultado.pontos.total : 0,
    ...(limite && { limite }),
    espera: esperaDaMao(mao, resultado),
    ...(notaLimpa && { nota: notaLimpa }),
  }
}

/** Guarda a mão no fim da lista. Passando de 50, a mais antiga sai. */
export function guardarMaoSalva(maos: readonly MaoSalva[], nova: MaoSalva): MaoSalva[] {
  return [...maos.filter(({ id }) => id !== nova.id), nova].slice(-LIMITE_MAOS_SALVAS)
}

export function apagarMaoSalva(maos: readonly MaoSalva[], id: string): MaoSalva[] {
  return maos.filter((mao) => mao.id !== id)
}

/** Da mais nova para a mais antiga, para a lista do Perfil. */
export function maosDaMaisNova(maos: readonly MaoSalva[]): MaoSalva[] {
  return [...maos].reverse()
}

const ehTexto = (valor: unknown): valor is string => typeof valor === 'string'
const ehNumero = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isFinite(valor)
const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)

function lerMeld(valor: unknown): MeldSalvo[] {
  if (!ehObjeto(valor) || !ehTexto(valor.pedras)) return []
  const tipo = TIPOS_MELD.find((opcao) => opcao === valor.tipo)
  return tipo ? [{ tipo, pedras: valor.pedras }] : []
}

function lerYaku(valor: unknown): YakuSalvo[] {
  if (!ehObjeto(valor) || !ehTexto(valor.nome) || !ehNumero(valor.han)) return []
  return [{ nome: valor.nome, han: valor.han, ...(valor.yakuman === true && { yakuman: true }) }]
}

/** Lê uma mão salva (do aparelho ou de um arquivo). A que não dá para ler fica de fora. */
export function lerMaoSalva(valor: unknown): MaoSalva[] {
  if (!ehObjeto(valor)) return []
  const { id, data, tipo, pedras, pedraVencedora, vitoria, ventoAssento, ventoRodada, espera } =
    valor
  const textos = [id, data, pedras, pedraVencedora, ventoAssento, ventoRodada]
  const numeros = [valor.dora, valor.uraDora, valor.akaDora, valor.han, valor.fu, valor.pontos]
  if (
    !textos.every(ehTexto) ||
    !numeros.every(ehNumero) ||
    (tipo !== 'real' && tipo !== 'estudo') ||
    (vitoria !== 'ron' && vitoria !== 'tsumo') ||
    !ehTexto(espera) ||
    !ehEspera(espera) ||
    !Array.isArray(valor.melds) ||
    !Array.isArray(valor.yaku)
  )
    return []
  const limite = ORDEM_PATAMAR.find((patamar) => patamar === valor.limite)
  return [
    {
      id: id as string,
      data: data as string,
      tipo,
      pedras: pedras as string,
      melds: valor.melds.flatMap(lerMeld),
      pedraVencedora: pedraVencedora as string,
      vitoria,
      ventoAssento: ventoAssento as string,
      ventoRodada: ventoRodada as string,
      riichi: valor.riichi === true,
      dora: valor.dora as number,
      uraDora: valor.uraDora as number,
      akaDora: valor.akaDora as number,
      yaku: valor.yaku.flatMap(lerYaku),
      han: valor.han as number,
      fu: valor.fu as number,
      pontos: valor.pontos as number,
      ...(limite && { limite }),
      espera,
      ...(ehTexto(valor.nota) &&
        valor.nota.trim() && { nota: valor.nota.slice(0, TAMANHO_MAXIMO_NOTA) }),
    },
  ]
}

/** `123m0p` → `['1m', '2m', '3m', '0p']`, para desenhar as pedras. */
export function pedrasDaNotacao(notacao: string): string[] {
  return [...notacao.matchAll(/(\d+)([mpsz])/g)].flatMap(([, numeros, naipe]) =>
    [...numeros].map((numero) => `${numero}${naipe}`),
  )
}
