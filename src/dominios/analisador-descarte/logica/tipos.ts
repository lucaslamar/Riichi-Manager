import type { Seguranca } from './seguranca'

/** Código mpsz de uma pedra (ex.: "5p", "0s" para aka, "7z"). */
export type Pedra = string

export type AlvoYaku = 'eficiencia' | 'honitsu' | 'chinitsu' | 'tanyao' | 'chiitoitsu' | 'toitoi' | 'yakuhai' | 'sanshoku' | 'ittsu'
export type Prioridade = 'velocidade' | 'valor'
export type FormaEspera = 'ryanmen' | 'kanchan' | 'penchan' | 'shanpon' | 'tanki' | 'multipla'
export type Naipe = 'm' | 'p' | 's'
export type AvisoDescarte = 'furiten' | 'sem-yaku' | 'descarta-dora'
/** Blocos complexos (Riichi Book 1, caps. 1.3 e 1.4). */
export type FormaComplexa =
  | 'ryankan'
  | 'ryanmenMaisUm'
  | 'kanchanMaisUm'
  | 'penchanMaisUm'
  | 'nobetan'
  | 'nakabukure'
  | 'sequenciaSalto'
  | 'aryanmen'
  | 'sanmenchan'
/** Yaku que a mão já mostra depois do descarte. */
export type CaminhoYaku = 'tanyao' | 'yakuhaiPronto' | 'yakuhaiPar' | 'honitsu' | 'chinitsu' | 'honitsuPerto'

/** Leitura da mão depois do descarte, além das pedras úteis (`leitura.ts`). */
export interface LeituraDescarte {
  formas: { forma: FormaComplexa; pedras: Pedra[] }[]
  caminhos: CaminhoYaku[]
  /** Doras na mão e nos melds depois do descarte (indicadores e aka). */
  doras: number
  /** Tenpai: quantas pedras para bater ainda não apareceram. */
  paraBater?: number
  /** 1-shanten: compras úteis que deixam escolher espera de dois lados ou mais. */
  pedrasBoas?: number
  /** 1-shanten: pedras úteis com a compra que leva a espera ruim valendo meia. */
  aceitacaoPesada?: number
  /** 1-shanten: média de pedras para bater no tenpai que cada compra útil deixa. */
  esperaMedia?: number
}

export interface MeldAnalise {
  pedras: Pedra[]
  /** Chii: sequência. Pon e kan: pedras iguais. */
  sequencia: boolean
}

export interface EntradaAnalise {
  /** Parte fechada da mão, já com a pedra comprada (14 − 3 por meld). */
  mao: Pedra[]
  melds: MeldAnalise[]
  indicadoresDora: Pedra[]
  /** Pedras que são dora (já convertidas dos indicadores). */
  doras: Pedra[]
  descartesProprios: Pedra[]
  /** Descartes e chamadas visíveis dos outros jogadores. */
  descartesOutros: Pedra[]
  /** Dragões, vento da rodada e vento do assento. */
  pedrasValor: Pedra[]
  alvo: AlvoYaku
  prioridade: Prioridade
  sanma?: boolean
  /**
   * Descartes de cada oponente (genbutsu). Com algum marcado, a segurança da
   * pedra entra no desempate depois do valor (Riichi Book 1, cap. 2.3).
   */
  descartesPorJogador?: Pedra[][]
}

export interface Espera {
  forma: FormaEspera
  pedras: Pedra[]
}

export interface PedraUkeire {
  pedra: Pedra
  restantes: number
}

export interface OpcaoDescarte {
  pedra: Pedra
  shanten: number
  /** 1-shanten ou 2-shanten perfeito (Riichi Book 1, cap. 1). */
  perfeito: boolean
  ukeire: PedraUkeire[]
  totalUkeire: number
  /** Espera do tenpai depois deste descarte. */
  espera?: Espera
  /** Em 1-shanten: a melhor espera que alguma compra deixa. */
  melhorEsperaPossivel?: FormaEspera
  naipe?: Naipe
  /** Segurança da pedra contra cada oponente (Riichi Book 1, cap. 6). */
  seguranca?: Partial<Record<'shimocha' | 'toimen' | 'kamicha', Seguranca>>
  /** Sequência do Sanshoku mirado (ex.: "345"). */
  sequencia?: string
  avisos: AvisoDescarte[]
  /** Só nas primeiras opções da Calculadora (`leitura.ts`). */
  leitura?: LeituraDescarte
}

/** Por que a melhor opção ganhou da segunda (o primeiro critério que as separou). */
export type MotivoDescarte =
  | 'avanca'
  | 'aceita-mais'
  | 'eficiencia'
  | 'espera'
  | 'melhoria'
  | 'valor'
  | 'seguranca'
  | 'bloco'
  | 'yaku'
  | 'forma-boa'

export interface ResultadoAnalise {
  /** −1 completa, 0 tenpai, n = n-shanten (já contando o melhor descarte). */
  shantenAtual: number
  opcoes: OpcaoDescarte[]
  /** Shanten pela eficiência pura, para comparar com o alvo. */
  shantenEficiencia: number
  motivo?: MotivoDescarte
  comparacaoAlvo?: { alvo: AlvoYaku; naipe?: Naipe; sequencia?: string; shanten: number }
}
