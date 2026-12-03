import { YAKU_LOCAL_POR_ID } from '@/dominios/calculadora-mao/logica/yakusLocais'

type Traduzir = (chave: string, parametros?: Record<string, string | number>) => string

/**
 * Nome e ajuda de uma conquista. As em série (mãos batidas, fan do MCR, Yaku e
 * Yaku locais) usam um texto com o número ou o nome do Yaku. As outras têm
 * `profile.badges.<id>`.
 */
export function nomeDaConquista(id: string, traduzir: Traduzir): string {
  if (id.startsWith('maos-')) return traduzir('profile.badges.hands.name', { count: Number(id.slice(5)) })
  if (id.startsWith('mcr-fan-')) return traduzir('profile.badges.fan.name', { fan: Number(id.slice(8)) })
  if (id.startsWith('local-')) return YAKU_LOCAL_POR_ID.get(id.slice(6))?.nome ?? id
  return traduzir(`profile.badges.${id}.name`)
}

export function ajudaDaConquista(id: string, traduzir: Traduzir): string {
  if (id.startsWith('maos-')) return traduzir('profile.badges.hands.help', { count: Number(id.slice(5)) })
  if (id.startsWith('mcr-fan-')) return traduzir('profile.badges.fan.help', { fan: Number(id.slice(8)) })
  if (id.startsWith('local-') || id.startsWith('yaku-')) {
    return traduzir('profile.badges.yakuHelp', { yaku: nomeDaConquista(id, traduzir) })
  }
  return traduzir(`profile.badges.${id}.help`)
}
