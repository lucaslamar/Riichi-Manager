/**
 * Nick e ID nos sites de jogar online (pedido do usuário em 03/12/2026), no
 * cadastro de jogadores e no Perfil. Os nomes dos sites são marcas: iguais em
 * todo idioma.
 */
export const PLATAFORMAS = [
  { id: 'mahjong-soul', nome: 'Mahjong Soul' },
  { id: 'tenhou', nome: 'Tenhou' },
  { id: 'riichi-city', nome: 'Riichi City' },
  { id: 'praca-riichi', nome: 'Praça Riichi' },
] as const

export type Plataforma = (typeof PLATAFORMAS)[number]['id']

export interface ContaOnline {
  nick?: string
  id?: string
}

export type ContasOnline = Partial<Record<Plataforma, ContaOnline>>

/** Maior nick ou ID aceito. */
export const TAMANHO_MAXIMO_CONTA = 40

const limpar = (valor: unknown) =>
  typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ').slice(0, TAMANHO_MAXIMO_CONTA) : ''

/**
 * Só as contas com nick ou ID, sem espaços sobrando. Lê também o que veio de
 * arquivo ou do armazenamento: o que não for texto some. Sem nenhuma, `undefined`.
 */
export function limparContas(valor: unknown): ContasOnline | undefined {
  if (typeof valor !== 'object' || valor === null) return undefined
  const contas: ContasOnline = {}
  for (const { id: plataforma } of PLATAFORMAS) {
    const conta = (valor as Record<string, unknown>)[plataforma]
    if (typeof conta !== 'object' || conta === null) continue
    const nick = limpar((conta as ContaOnline).nick)
    const id = limpar((conta as ContaOnline).id)
    if (nick || id) contas[plataforma] = { ...(nick && { nick }), ...(id && { id }) }
  }
  return Object.keys(contas).length > 0 ? contas : undefined
}

/** As contas preenchidas, na ordem dos sites. */
export function contasPreenchidas(contas: ContasOnline | undefined) {
  return PLATAFORMAS.flatMap(({ id, nome }) => {
    const conta = contas?.[id]
    return conta ? [{ plataforma: id, nome, nick: conta.nick, id: conta.id }] : []
  })
}
