import { limparContas, type ContasOnline } from '@/dominios/jogadores/logica/contasOnline'
import { nomeProprio } from '@/dominios/jogadores/logica/nomeProprio'
import { LIMITE_MAOS_SALVAS, lerMaoSalva, type MaoSalva } from './maosSalvas'

/**
 * Perfil do jogador: um por aparelho, só local (sem login nem servidor).
 * Funções puras: quem lê e grava é `persistencia/perfilLocal.ts`.
 */

/** Maior nome aceito, para caber no cartão do Perfil em 320px. */
export const TAMANHO_MAXIMO_NOME = 24

export interface Conquista {
  id: string
  /** Data ISO de quando foi desbloqueada. */
  data: string
}

export interface XpDoDia {
  /** Data local AAAA-MM-DD. */
  data: string
  porFonte: Record<string, number>
}

/**
 * Mão que a pessoa marcou como sua em "De quem é a mão?" no resultado da calculadora
 * (pedido do usuário em 03/12/2026). Guarda só o que conta para as conquistas.
 */
export interface MaoMinha {
  /** Do resultado mostrado: desmarcar tira esta mão e marcar de novo não conta duas vezes. */
  id: string
  /** Data ISO de quando foi marcada. */
  data: string
  modo: 'riichi' | 'mcr'
  /** Ids dos Yaku de conquista (`YAKUS_CONQUISTA`). */
  yakus?: string[]
  /** Ids dos Yaku locais. */
  locais?: string[]
  patamar?: string
  honba?: number
  flamejante?: boolean
  /** MCR: o fan total da mão. */
  fan?: number
}

export interface PerfilJogador {
  versao: 1
  /** Vazio quando a pessoa pulou o nome: a tela mostra o nome padrão do idioma. */
  nome: string
  /** A pergunta do nome já apareceu (no primeiro acesso ao Perfil). */
  nomePerguntado: boolean
  /** Com apelido, ele é o título do Perfil e o nome fica embaixo. */
  apelido?: string
  clube?: string
  /** Nick e ID nos sites de jogar online. */
  contas?: ContasOnline
  /** Id da foto escolhida (`avatares.ts`). Sem ela, a inicial do nome. */
  avatar?: string
  criadoEm: string
  xp: number
  /** Ids dos eventos de XP já contados: o mesmo evento nunca conta duas vezes. */
  eventosXp: string[]
  /** XP ganho hoje por fonte, só das fontes com limite diário. */
  xpDoDia?: XpDoDia
  conquistas: Conquista[]
  /** Mãos salvas pelo resultado da Calculadora de Mão (até 50, `maosSalvas.ts`). */
  maosSalvas: MaoSalva[]
  maosMinhas?: MaoMinha[]
}

export function limparNome(nome: string): string {
  return nome.trim().replace(/\s+/g, ' ').slice(0, TAMANHO_MAXIMO_NOME)
}

export interface IdentidadePerfil {
  nome: string
  apelido?: string
  clube?: string
  contas?: ContasOnline
}

/** Troca nome, apelido, clube e contas. Campo vazio sai do perfil. */
export function definirIdentidade(perfil: PerfilJogador, dados: IdentidadePerfil): PerfilJogador {
  const novo: PerfilJogador = { ...perfil, nome: nomeProprio(limparNome(dados.nome)), nomePerguntado: true }
  delete novo.apelido
  delete novo.clube
  delete novo.contas
  const apelido = limparNome(dados.apelido ?? '')
  const clube = limparNome(dados.clube ?? '')
  const contas = limparContas(dados.contas)
  return { ...novo, ...(apelido && { apelido }), ...(clube && { clube }), ...(contas && { contas }) }
}

/**
 * O Perfil já tem o nome, o apelido, o clube e os nicks do jogador, do jeito que
 * ficam salvos (limpos). Serve para não gravar nem copiar à toa.
 */
export function mesmaIdentidade(perfil: PerfilJogador, jogador: IdentidadePerfil): boolean {
  return JSON.stringify(definirIdentidade(perfil, perfil)) === JSON.stringify(definirIdentidade(perfil, jogador))
}

/** A foto do Perfil (`null` volta para a inicial do nome). */
export function definirAvatar(perfil: PerfilJogador, avatar: string | null): PerfilJogador {
  const novo = { ...perfil }
  delete novo.avatar
  return avatar ? { ...novo, avatar } : novo
}

/** Marca a mão como minha. A mesma mão (mesmo id) não entra duas vezes. */
export function marcarMaoMinha(perfil: PerfilJogador, mao: MaoMinha): PerfilJogador {
  const maos = perfil.maosMinhas ?? []
  if (maos.some(({ id }) => id === mao.id)) return perfil
  return { ...perfil, maosMinhas: [...maos, mao] }
}

/** Desmarca a mão. As conquistas que ela já deu ficam. */
export function desmarcarMaoMinha(perfil: PerfilJogador, id: string): PerfilJogador {
  const maos = perfil.maosMinhas ?? []
  if (!maos.some((mao) => mao.id === id)) return perfil
  const restantes = maos.filter((mao) => mao.id !== id)
  const novo: PerfilJogador = { ...perfil, maosMinhas: restantes }
  if (restantes.length === 0) delete novo.maosMinhas
  return novo
}

export function criarPerfil(nome: string, agora: Date): PerfilJogador {
  return {
    versao: 1,
    nome: nomeProprio(limparNome(nome)),
    nomePerguntado: limparNome(nome) !== '',
    criadoEm: agora.toISOString(),
    xp: 0,
    eventosXp: [],
    conquistas: [],
    maosSalvas: [],
  }
}

/** Inicial do avatar: a primeira letra do nome (ou do nome padrão). */
export function inicialDoNome(nome: string): string {
  return [...nome.trim()][0]?.toLocaleUpperCase() ?? '?'
}

const ehTexto = (valor: unknown): valor is string => typeof valor === 'string'

function lerXpDoDia(valor: unknown): XpDoDia | undefined {
  const xpDoDia = valor as XpDoDia
  if (typeof valor !== 'object' || valor === null || !ehTexto(xpDoDia.data)) return undefined
  if (typeof xpDoDia.porFonte !== 'object' || xpDoDia.porFonte === null) return undefined
  const porFonte = Object.fromEntries(
    Object.entries(xpDoDia.porFonte).filter(([, xp]) => typeof xp === 'number' && Number.isFinite(xp)),
  )
  return { data: xpDoDia.data, porFonte }
}

function ehConquista(valor: unknown): valor is Conquista {
  const conquista = valor as Conquista
  return typeof valor === 'object' && valor !== null && ehTexto(conquista.id) && ehTexto(conquista.data)
}

const ehNumero = (valor: unknown): valor is number => typeof valor === 'number' && Number.isFinite(valor)

export function lerMaoMinha(valor: unknown): MaoMinha[] {
  const mao = valor as MaoMinha
  if (typeof valor !== 'object' || valor === null || !ehTexto(mao.id) || !ehTexto(mao.data)) return []
  if (mao.modo !== 'riichi' && mao.modo !== 'mcr') return []
  return [
    {
      id: mao.id,
      data: mao.data,
      modo: mao.modo,
      ...(Array.isArray(mao.yakus) && { yakus: mao.yakus.filter(ehTexto) }),
      ...(Array.isArray(mao.locais) && { locais: mao.locais.filter(ehTexto) }),
      ...(ehTexto(mao.patamar) && { patamar: mao.patamar }),
      ...(ehNumero(mao.honba) && { honba: mao.honba }),
      ...(mao.flamejante === true && { flamejante: true }),
      ...(ehNumero(mao.fan) && { fan: mao.fan }),
    },
  ]
}

/**
 * Lê o perfil salvo. Devolve `null` quando o dado não é um perfil desta versão:
 * quem chama guarda uma cópia antes de gravar outro por cima.
 */
export function interpretarPerfil(salvo: unknown): PerfilJogador | null {
  if (typeof salvo !== 'object' || salvo === null) return null
  const perfil = salvo as Partial<PerfilJogador>
  if (perfil.versao !== 1 || !ehTexto(perfil.nome) || !ehTexto(perfil.criadoEm)) return null
  const xpDoDia = lerXpDoDia(perfil.xpDoDia)
  const apelido = ehTexto(perfil.apelido) ? limparNome(perfil.apelido) : ''
  const clube = ehTexto(perfil.clube) ? limparNome(perfil.clube) : ''
  const contas = limparContas(perfil.contas)
  return {
    versao: 1,
    nome: limparNome(perfil.nome),
    // Perfil sem o campo, com nome, já respondeu a pergunta.
    nomePerguntado: perfil.nomePerguntado === true || limparNome(perfil.nome) !== '',
    ...(apelido && { apelido }),
    ...(clube && { clube }),
    ...(contas && { contas }),
    ...(ehTexto(perfil.avatar) && perfil.avatar !== '' && { avatar: perfil.avatar }),
    criadoEm: perfil.criadoEm,
    xp: typeof perfil.xp === 'number' && Number.isFinite(perfil.xp) ? Math.max(0, perfil.xp) : 0,
    eventosXp: Array.isArray(perfil.eventosXp) ? perfil.eventosXp.filter(ehTexto) : [],
    ...(xpDoDia && { xpDoDia }),
    conquistas: Array.isArray(perfil.conquistas) ? perfil.conquistas.filter(ehConquista) : [],
    maosSalvas: Array.isArray(perfil.maosSalvas)
      ? perfil.maosSalvas.flatMap(lerMaoSalva).slice(-LIMITE_MAOS_SALVAS)
      : [],
    ...(Array.isArray(perfil.maosMinhas) &&
      perfil.maosMinhas.length > 0 && { maosMinhas: perfil.maosMinhas.flatMap(lerMaoMinha) }),
  }
}
