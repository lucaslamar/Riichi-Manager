import { useEffect, useRef } from 'react'
import { tocarAlarme } from '@/compartilhado/adaptadores/alarme'
import { vibrar } from '@/compartilhado/adaptadores/vibracao'

/** Toca uma vez, na passagem para o zero com o relógio correndo nesta tela. */
export function useAlarmeRelogio(esgotado: boolean, rodando: boolean) {
  const esgotadoAntes = useRef(esgotado)
  useEffect(() => {
    if (esgotado && !esgotadoAntes.current && rodando) {
      tocarAlarme()
      vibrar([300, 120, 300])
    }
    esgotadoAntes.current = esgotado
  }, [esgotado, rodando])
}
