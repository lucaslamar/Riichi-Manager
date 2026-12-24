import { useEffect, useRef } from 'react'
import { tocarAlarme, tocarAviso } from '@/compartilhado/adaptadores/alarme'
import { vibrar } from '@/compartilhado/adaptadores/vibracao'
import { acabou, avisosTocados, estaRodando, passouDoAviso } from '../../logica/relogio'
import type { Relogio } from '../../logica/tipos'
import { useSomRelogio } from './useSomRelogio'

/**
 * Com o relógio correndo nesta tela: um aviso a cada 10 minutos e o alarme na passagem
 * para o zero. No mudo, o zero só vibra.
 */
export function useAlarmeRelogio(relogio: Relogio | null, agora: number, crescente = false) {
  const { mudo } = useSomRelogio(crescente ? 'cronometro' : 'timer')
  const rodando = !!relogio && estaRodando(relogio)
  const esgotado = !!relogio && !crescente && acabou(relogio, agora)
  const avisos = relogio ? avisosTocados(relogio, agora) : 0
  const atrasado = !!relogio && passouDoAviso(relogio, agora)
  const esgotadoAntes = useRef(esgotado)
  const avisosAntes = useRef(avisos)
  useEffect(() => {
    if (rodando && esgotado && !esgotadoAntes.current) {
      if (!mudo) tocarAlarme()
      vibrar([300, 120, 300])
    } else if (rodando && !esgotado && !mudo && !atrasado && avisos > avisosAntes.current) {
      tocarAviso()
    }
    esgotadoAntes.current = esgotado
    avisosAntes.current = avisos
  }, [esgotado, rodando, avisos, atrasado, mudo])
}
