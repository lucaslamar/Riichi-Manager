import { useEffect, useRef } from 'react'
import { usePartidas } from '@/dominios/centerpiece/interface/hooks/usePartidas'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { verificarConquistasDasPartidas } from '../persistencia/xpLocal'

/**
 * Sem tela: confere as conquistas de partida quando as partidas ou o "Este sou
 * eu" mudam. Fica num componente próprio para só ele renderizar a cada mão.
 */
export default function ConquistasDasPartidas() {
  const { partidas } = usePartidas()
  const { euId } = useEu()
  const euAnterior = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    // Na abertura e ao trocar o "eu", sem aviso: é o que já tinha acontecido.
    const silencioso = euAnterior.current !== euId
    euAnterior.current = euId
    verificarConquistasDasPartidas(partidas, euId, { silencioso })
  }, [partidas, euId])

  return null
}
