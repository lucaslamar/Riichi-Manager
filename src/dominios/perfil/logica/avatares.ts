/**
 * Fotos do Perfil (pedidos do usuário em 03/12/2026). Cada uma é desenhada no
 * app: uma pedra, um ícone, uma carta de tarô, um desenho próprio ou a imagem
 * do clube. O nome está em `rotulo` (as pedras usam os nomes de `tiles.*`) ou,
 * sem ele, em `profile.avatars.items.<id>`.
 */
export type DesenhoAvatar =
  | { tipo: 'pedra'; arquivo: string }
  | { tipo: 'icone'; classe: string }
  /** Os 22 arcanos maiores, desenhados pelo app (`CartaTaro`). */
  | { tipo: 'carta'; numeral: string }
  /** `cheio`: ocupa o círculo inteiro (bandeiras, time e os medalhões do zodíaco). */
  | { tipo: 'desenho'; cheio?: boolean }
  | { tipo: 'imagem'; arquivo: string }

export const GRUPOS_AVATAR = ['mahjong', 'zodiaco', 'taro', 'fe', 'causas', 'timesClubes'] as const
export type GrupoAvatar = (typeof GRUPOS_AVATAR)[number]

export interface Avatar {
  id: string
  grupo: GrupoAvatar
  desenho: DesenhoAvatar
  rotulo?: { chave: string; valores?: Record<string, number> }
}

const pedra = (id: string, arquivo: string, chave: string, numero?: number): Avatar => ({
  id,
  grupo: 'mahjong',
  desenho: { tipo: 'pedra', arquivo },
  rotulo: { chave: `tiles.${chave}`, ...(numero && { valores: { number: numero } }) },
})
const desenho = (id: string, grupo: GrupoAvatar, cheio = false): Avatar => ({
  id,
  grupo,
  desenho: { tipo: 'desenho', ...(cheio && { cheio }) },
})
const icone = (id: string, grupo: GrupoAvatar, classe: string): Avatar => ({
  id,
  grupo,
  desenho: { tipo: 'icone', classe },
})
/** Os 22 arcanos maiores, os do Clube do Tarô de Lord of the Mysteries. */
const carta = (id: string, numeral: string): Avatar => ({ id, grupo: 'taro', desenho: { tipo: 'carta', numeral } })

const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
/** Os naipes, com os ids de antes (`pin1`, `sou1`) para a foto salva continuar valendo. */
const naipe = (prefixo: 'man' | 'pin' | 'sou', arquivo: 'Man' | 'Pin' | 'Sou') => [
  ...NUMEROS.map((numero) => pedra(`${prefixo}${numero}`, `${arquivo}${numero}`, prefixo, numero)),
  pedra(`${prefixo}5-aka`, `${arquivo}5-Dora`, `red${arquivo}`),
]

/** Todas as pedras do Riichi (pedido do usuário em 03/12/2026), com os três 5 vermelhos. */
const PEDRAS: Avatar[] = [
  ...naipe('man', 'Man'),
  ...naipe('pin', 'Pin'),
  ...naipe('sou', 'Sou'),
  pedra('ton', 'Ton', 'east'),
  pedra('nan', 'Nan', 'south'),
  pedra('shaa', 'Shaa', 'west'),
  pedra('pei', 'Pei', 'north'),
  pedra('haku', 'Haku', 'white'),
  pedra('hatsu', 'Hatsu', 'green'),
  pedra('chun', 'Chun', 'red'),
]

export const AVATARES: readonly Avatar[] = [
  ...PEDRAS,
  desenho('palito', 'mahjong'),
  desenho('dados', 'mahjong'),

  ...['rato', 'boi', 'tigre', 'coelho', 'dragao', 'serpente', 'cavalo', 'cabra', 'macaco', 'galo', 'cao', 'porco'].map(
    (animal) => desenho(animal, 'zodiaco', true),
  ),

  carta('louco', '0'),
  carta('mago', 'I'),
  carta('sacerdotisa', 'II'),
  carta('imperatriz', 'III'),
  carta('imperador', 'IV'),
  carta('hierofante', 'V'),
  carta('enamorados', 'VI'),
  carta('carro', 'VII'),
  carta('forca', 'VIII'),
  carta('eremita', 'IX'),
  carta('roda', 'X'),
  carta('justica', 'XI'),
  carta('enforcado', 'XII'),
  carta('morte', 'XIII'),
  carta('temperanca', 'XIV'),
  carta('diabo', 'XV'),
  carta('torre', 'XVI'),
  carta('estrela', 'XVII'),
  carta('lua', 'XVIII'),
  carta('sol', 'XIX'),
  carta('julgamento', 'XX'),
  carta('mundo', 'XXI'),

  icone('cruz', 'fe', 'fa-cross'),
  desenho('biblia', 'fe'),
  desenho('terco', 'fe'),

  desenho('lgbt', 'causas', true),
  desenho('autismo', 'causas'),
  desenho('pcd', 'causas', true),
  desenho('vidasNegras', 'causas', true),
  desenho('girlPower', 'causas', true),

  desenho('flamengo', 'timesClubes', true),
  { id: 'cmc', grupo: 'timesClubes', desenho: { tipo: 'imagem', arquivo: 'avatares/cmc.png' } },
]

/** Fotos que saíram do catálogo e a que ficou no lugar (os palitos de pontos saíram em 03/12/2026). */
const SUBSTITUTAS: Record<string, string> = { palitos: 'palito' }

export function avatarDoId(id: string | undefined): Avatar | undefined {
  if (!id) return undefined
  const atual = SUBSTITUTAS[id] ?? id
  return AVATARES.find((avatar) => avatar.id === atual)
}
