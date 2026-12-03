/**
 * Fotos do Perfil (pedido do usuário em 03/12/2026). Cada uma é desenhada no
 * app: uma pedra, um ícone, uma carta de tarô, um desenho próprio ou a imagem
 * do clube. O nome de cada uma está em `profile.avatars.items.<id>`.
 */
export type DesenhoAvatar =
  | { tipo: 'pedra'; arquivo: string }
  | { tipo: 'icone'; classe: string }
  | { tipo: 'carta'; numeral: string; classe: string }
  /** `cheio`: bandeira e time, que ocupam o círculo inteiro. */
  | { tipo: 'desenho'; cheio?: boolean }
  | { tipo: 'imagem'; arquivo: string }

export const GRUPOS_AVATAR = ['mahjong', 'zodiaco', 'taro', 'fe', 'causas', 'times', 'clubes'] as const
export type GrupoAvatar = (typeof GRUPOS_AVATAR)[number]

export interface Avatar {
  id: string
  grupo: GrupoAvatar
  desenho: DesenhoAvatar
}

const pedra = (id: string, arquivo: string): Avatar => ({ id, grupo: 'mahjong', desenho: { tipo: 'pedra', arquivo } })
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
const carta = (id: string, numeral: string, classe: string): Avatar => ({
  id,
  grupo: 'taro',
  desenho: { tipo: 'carta', numeral, classe },
})

export const AVATARES: readonly Avatar[] = [
  pedra('chun', 'Chun'),
  pedra('hatsu', 'Hatsu'),
  pedra('haku', 'Haku'),
  pedra('ton', 'Ton'),
  pedra('pin1', 'Pin1'),
  pedra('sou1', 'Sou1'),
  desenho('palito', 'mahjong'),
  desenho('palitos', 'mahjong'),
  icone('dados', 'mahjong', 'fa-dice'),

  ...['rato', 'boi', 'tigre', 'coelho', 'dragao', 'serpente', 'cavalo', 'cabra', 'macaco', 'galo', 'cao', 'porco'].map(
    (animal) => desenho(animal, 'zodiaco'),
  ),

  carta('louco', '0', 'fa-person-hiking'),
  carta('mago', 'I', 'fa-wand-magic-sparkles'),
  carta('sacerdotisa', 'II', 'fa-scroll'),
  carta('imperatriz', 'III', 'fa-wheat-awn'),
  carta('imperador', 'IV', 'fa-crown'),
  carta('hierofante', 'V', 'fa-key'),
  carta('enamorados', 'VI', 'fa-heart'),
  carta('carro', 'VII', 'fa-horse-head'),
  carta('forca', 'VIII', 'fa-hand-fist'),
  carta('eremita', 'IX', 'fa-lightbulb'),
  carta('roda', 'X', 'fa-dharmachakra'),
  carta('justica', 'XI', 'fa-scale-balanced'),
  carta('enforcado', 'XII', 'fa-person fa-rotate-180'),
  carta('morte', 'XIII', 'fa-skull'),
  carta('temperanca', 'XIV', 'fa-glass-water'),
  carta('diabo', 'XV', 'fa-fire'),
  carta('torre', 'XVI', 'fa-chess-rook'),
  carta('estrela', 'XVII', 'fa-star'),
  carta('lua', 'XVIII', 'fa-moon'),
  carta('sol', 'XIX', 'fa-sun'),
  carta('julgamento', 'XX', 'fa-bullhorn'),
  carta('mundo', 'XXI', 'fa-earth-americas'),

  icone('biblia', 'fe', 'fa-book-bible'),
  icone('cruz', 'fe', 'fa-cross'),

  desenho('lgbt', 'causas', true),
  desenho('autismo', 'causas'),
  icone('pcd', 'causas', 'fa-wheelchair'),

  desenho('flamengo', 'times', true),

  { id: 'cmc', grupo: 'clubes', desenho: { tipo: 'imagem', arquivo: 'avatares/cmc.png' } },
]

export function avatarDoId(id: string | undefined): Avatar | undefined {
  return id ? AVATARES.find((avatar) => avatar.id === id) : undefined
}
