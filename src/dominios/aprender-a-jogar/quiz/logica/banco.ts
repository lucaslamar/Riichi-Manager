import { parseMao } from '@/compartilhado/mahjong/notacao'

/**
 * Banco do Quiz (spec quiz.md): capítulos → níveis → perguntas, num JSON
 * versionado em `public/quiz/pt-BR/quiz-riichi.json`. O conteúdo fica no
 * arquivo de dados, e só os textos da tela vão para `public/locales`.
 * Nas perguntas, `[3s]` vira a pedra na linha e `mao` vira a fileira de pedras.
 */
interface PerguntaBase {
  id: string
  pergunta: string
  /** Mão em notação compacta ("123m456p789s11122z", espaços aceitos). */
  mao?: string
  explicacao: string
  dificuldade: 1 | 2 | 3
  tags: string[]
}

export interface PerguntaMultipla extends PerguntaBase {
  tipo: 'multipla'
  opcoes: string[]
  /** Índice da certa em `opcoes`. */
  correta: number
}

export interface PerguntaVf extends PerguntaBase {
  tipo: 'vf'
  correta: boolean
}

export type PerguntaQuiz = PerguntaMultipla | PerguntaVf

/** O resumo do tema que abre o nível, antes das perguntas. Pontos e legenda aceitam os tokens `[3s]`. */
export interface LicaoNivel {
  resumo: string
  pontos: string[]
  exemplo?: { mao: string; legenda: string }
}

export interface NivelQuiz {
  id: string
  titulo: string
  licao?: LicaoNivel
  perguntas: PerguntaQuiz[]
}

export interface CapituloQuiz {
  id: number
  titulo: string
  descricao: string
  niveis: NivelQuiz[]
}

export interface BancoQuiz {
  versao: number
  capitulos: CapituloQuiz[]
}

const ehTexto = (valor: unknown): valor is string => typeof valor === 'string' && valor.trim() !== ''

/** Problemas de uma pergunta (vazio quando está boa): o teste do banco e o carregador usam. */
export function problemasDaPergunta(pergunta: PerguntaQuiz): string[] {
  const problemas: string[] = []
  if (!ehTexto(pergunta.id)) problemas.push('sem id')
  if (!ehTexto(pergunta.pergunta)) problemas.push('sem pergunta')
  if (!ehTexto(pergunta.explicacao)) problemas.push('sem explicação')
  if (![1, 2, 3].includes(pergunta.dificuldade)) problemas.push('dificuldade fora de 1 a 3')
  if (!Array.isArray(pergunta.tags)) problemas.push('sem tags')
  if (pergunta.tipo === 'multipla') {
    if (!Array.isArray(pergunta.opcoes) || pergunta.opcoes.length < 2 || !pergunta.opcoes.every(ehTexto)) {
      problemas.push('opções inválidas')
    } else if (!Number.isInteger(pergunta.correta) || pergunta.correta < 0 || pergunta.correta >= pergunta.opcoes.length) {
      problemas.push('"correta" fora das opções')
    }
  } else if (pergunta.tipo === 'vf') {
    if (typeof pergunta.correta !== 'boolean') problemas.push('"correta" não é verdadeiro ou falso')
  } else {
    problemas.push('tipo desconhecido')
  }
  if (pergunta.mao !== undefined) {
    const sobra = pergunta.mao.replace(/\s/g, '').replace(/[0-9]+[mps]|[1-7]+z/g, '')
    if (sobra !== '' || parseMao(pergunta.mao).length === 0) problemas.push(`mão "${pergunta.mao}" não lê`)
  }
  return problemas
}

/** Lê o JSON do banco. Pergunta com problema fica de fora (não derruba o Quiz inteiro). */
export function interpretarBanco(dados: unknown): BancoQuiz {
  const bruto = dados as Partial<BancoQuiz> | null
  if (!bruto || !Array.isArray(bruto.capitulos)) throw new Error('Banco do Quiz inválido.')
  return {
    versao: Number(bruto.versao) || 1,
    capitulos: bruto.capitulos.map((capitulo) => ({
      ...capitulo,
      niveis: capitulo.niveis.map((nivel) => ({
        ...nivel,
        perguntas: nivel.perguntas.filter((pergunta) => problemasDaPergunta(pergunta).length === 0),
      })),
    })),
  }
}

export const todasAsPerguntas = (banco: BancoQuiz): PerguntaQuiz[] =>
  banco.capitulos.flatMap((capitulo) => capitulo.niveis.flatMap((nivel) => nivel.perguntas))

export const todosOsNiveis = (banco: BancoQuiz): NivelQuiz[] =>
  banco.capitulos.flatMap((capitulo) => capitulo.niveis)

/** Uma opção na tela: o texto e se é a certa. No V ou F, são "Verdadeiro" e "Falso" (ou "Sim" e "Não"). */
export interface OpcaoNaTela {
  texto: string
  certa: boolean
}

/** Embaralha (Fisher–Yates) sem mexer no original. `aleatorio` devolve de 0 a 1, como `Math.random`. */
export function embaralhar<T>(itens: readonly T[], aleatorio: () => number = Math.random): T[] {
  const copia = [...itens]
  for (let indice = copia.length - 1; indice > 0; indice--) {
    const outro = Math.floor(aleatorio() * (indice + 1))
    ;[copia[indice], copia[outro]] = [copia[outro], copia[indice]]
  }
  return copia
}

/**
 * Opções da pergunta na ordem da tela: as da múltipla escolha embaralhadas
 * (a certa continua certa) e as do V ou F sempre na mesma ordem. A pergunta
 * que termina em "?" responde com Sim e Não, a afirmação com Verdadeiro e Falso.
 */
export function opcoesNaTela(
  pergunta: PerguntaQuiz,
  rotulos: { verdadeiro: string; falso: string; sim: string; nao: string },
  aleatorio: () => number = Math.random,
): OpcaoNaTela[] {
  if (pergunta.tipo === 'multipla') {
    return embaralhar(
      pergunta.opcoes.map((texto, indice) => ({ texto, certa: indice === pergunta.correta })),
      aleatorio,
    )
  }
  const ehPergunta = pergunta.pergunta.trim().endsWith('?')
  return [
    { texto: ehPergunta ? rotulos.sim : rotulos.verdadeiro, certa: pergunta.correta },
    { texto: ehPergunta ? rotulos.nao : rotulos.falso, certa: !pergunta.correta },
  ]
}
