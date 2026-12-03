import { useEffect, useRef } from 'react'
import { assinarImagemSalva } from '@/compartilhado/historia-mao/eventos'
import { usePartidas } from '@/dominios/centerpiece/interface/hooks/usePartidas'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { usePlacaresMcr } from '@/dominios/placar-mcr/interface/usePlacaresMcr'
import { registrarAcao, verificarConquistasDasPartidas } from '../persistencia/xpLocal'

/**
 * Sem tela: confere as conquistas de partida quando as partidas, os placares
 * do MCR ou o "Este sou eu" mudam, e as de ação que vêm de outras telas (a
 * imagem da mão). Fica num componente próprio para só ele renderizar a cada mão.
 */
export default function VigiaConquistas() {
  const { partidas } = usePartidas()
  const placaresMcr = usePlacaresMcr()
  const { euId } = useEu()
  const euAnterior = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    // Na abertura e ao trocar o "eu", sem aviso: é o que já tinha acontecido.
    const silencioso = euAnterior.current !== euId
    euAnterior.current = euId
    verificarConquistasDasPartidas(partidas, placaresMcr, euId, { silencioso })
  }, [partidas, placaresMcr, euId])

  useEffect(
    () =>
      assinarImagemSalva((resultado) =>
        registrarAcao(...(resultado === 'compartilhado' ? ['foto-mao', 'postar-redes'] : ['foto-mao'])),
      ),
    [],
  )

  return null
}
