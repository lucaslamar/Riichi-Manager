/**
 * "Você × outro jogador": os dois lado a lado no ranking e o confronto direto. Sem tela.
 * A distância em si é a mesma do próximo (`projetarUltrapassagem`).
 */
import { CADEIRAS, type Cadeira, type Partida } from '@/dominios/centerpiece/logica/partida'

export interface LinhaComparavel {
  jogadorId: string
  posicao: number
  pontos: number
  partidas: number
}

export type Lado = 'eu' | 'outro'

export interface ItemComparado {
  id: 'posicao' | 'pontos' | 'media' | 'partidas' | 'forma'
  eu: number
  outro: number
  /** Quem vai melhor nesta linha (em Partidas, quem jogou mais). null no empate. */
  melhor: Lado | null
}

function quemVaiMelhor(eu: number, outro: number, menorEhMelhor = false): Lado | null {
  if (eu === outro) return null
  return eu < outro === menorEhMelhor ? 'eu' : 'outro'
}

/** As linhas do lado a lado. null se um dos dois não está no ranking. */
export function ladoALado(
  linhas: readonly LinhaComparavel[],
  euId: string,
  outroId: string,
  formaDe: (jogadorId: string) => number | null,
): ItemComparado[] | null {
  const eu = linhas.find((linha) => linha.jogadorId === euId)
  const outro = linhas.find((linha) => linha.jogadorId === outroId)
  if (!eu || !outro) return null
  const media = (linha: LinhaComparavel) => (linha.partidas ? linha.pontos / linha.partidas : 0)
  const itens: ItemComparado[] = [
    { id: 'posicao', eu: eu.posicao, outro: outro.posicao, melhor: quemVaiMelhor(eu.posicao, outro.posicao, true) },
    { id: 'pontos', eu: eu.pontos, outro: outro.pontos, melhor: quemVaiMelhor(eu.pontos, outro.pontos) },
    { id: 'media', eu: media(eu), outro: media(outro), melhor: quemVaiMelhor(media(eu), media(outro)) },
    { id: 'partidas', eu: eu.partidas, outro: outro.partidas, melhor: quemVaiMelhor(eu.partidas, outro.partidas) },
  ]
  const formaEu = formaDe(euId)
  const formaOutro = formaDe(outroId)
  if (formaEu !== null && formaOutro !== null) {
    itens.push({ id: 'forma', eu: formaEu, outro: formaOutro, melhor: quemVaiMelhor(formaEu, formaOutro) })
  }
  return itens
}

const cadeiraDe = (partida: Partida, jogadorId: string): Cadeira | undefined =>
  CADEIRAS.find((cadeira) => partida.assentos[cadeira]?.jogadorId === jogadorId)

/**
 * Ainda tem o mão a mão: quem bateu em quem. A registrada à mão, a migrada de versão
 * antiga e a já resumida (`maos`) só guardam os totais de cada um.
 */
function temMaoAMao(partida: Partida): boolean {
  if (partida.registradaManual) return false
  const eventos = partida.eventos ?? []
  if (eventos.some(({ tipo }) => tipo === 'legado')) return false
  return eventos.some(({ tipo }) => tipo === 'ron' || tipo === 'tsumo' || tipo === 'ryukyoku' || tipo === 'abortivo')
}

export interface RonsEntre {
  /** Mesas em que os dois jogaram. */
  mesas: number
  /** Dessas, as que ainda têm o mão a mão. Os rons só saem delas. */
  mesasComMaos: number
  euNoOutro: number
  outroEmMim: number
}

/** Rons de um no outro nas mesas em que os dois jogaram. No ron duplo, conta para cada vencedor. */
export function ronsEntre(partidas: readonly Partida[], euId: string, outroId: string): RonsEntre {
  const contagem: RonsEntre = { mesas: 0, mesasComMaos: 0, euNoOutro: 0, outroEmMim: 0 }
  for (const partida of partidas) {
    const eu = cadeiraDe(partida, euId)
    const outro = cadeiraDe(partida, outroId)
    if (eu === undefined || outro === undefined) continue
    contagem.mesas += 1
    if (!temMaoAMao(partida)) continue
    contagem.mesasComMaos += 1
    for (const { tipo, detalhe } of partida.eventos) {
      if (tipo !== 'ron' || !detalhe) continue
      if (detalhe.pagador === outro && detalhe.vencedores?.includes(eu)) contagem.euNoOutro += 1
      if (detalhe.pagador === eu && detalhe.vencedores?.includes(outro)) contagem.outroEmMim += 1
    }
  }
  return contagem
}
