import { useEffect, useState } from 'react'
import type { Updater } from 'use-immer'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { agendarFimDoAviso } from '@/compartilhado/preferencias/tempoDosAvisos'

/** Quanto tempo o "Desfazer" fica na tela. */
const DURACAO_MS = 6000

type EstadoAntes = Pick<Mao, 'pedras' | 'indiceAgari' | 'agariMeld' | 'descartes'>

interface UltimoDescarte {
  pedra: string
  antes: EstadoAntes
}

/**
 * Desfaz só o último descarte automático do analisador: devolve a pedra à mão
 * (na mesma posição e com o selo de compra, se era a compra) e a tira dos
 * Descartes. Some depois de alguns segundos ou quando a mão muda de outro jeito.
 */
export function useDesfazerDescarte(mao: Mao, atualizarMao: Updater<Mao>) {
  const [ultimo, setUltimo] = useState<UltimoDescarte | null>(null)

  useEffect(() => {
    if (!ultimo) return
    const temporizador = agendarFimDoAviso(() => setUltimo(null), DURACAO_MS)
    return () => window.clearTimeout(temporizador)
  }, [ultimo])

  // Vale só enquanto a mão é a que ficou logo depois do descarte.
  const valido =
    !!ultimo &&
    mao.pedras.length === ultimo.antes.pedras.length - 1 &&
    mao.descartes.length === ultimo.antes.descartes.length + 1

  const registrar = (pedra: string) =>
    setUltimo({
      pedra,
      antes: {
        pedras: [...mao.pedras],
        indiceAgari: mao.indiceAgari,
        agariMeld: mao.agariMeld,
        descartes: [...mao.descartes],
      },
    })

  const desfazer = () => {
    if (!ultimo || !valido) return
    const { antes } = ultimo
    atualizarMao((rascunho) => {
      rascunho.pedras = [...antes.pedras]
      rascunho.indiceAgari = antes.indiceAgari
      rascunho.agariMeld = antes.agariMeld
      rascunho.descartes = [...antes.descartes]
    })
    setUltimo(null)
  }

  return { pedra: valido ? (ultimo?.pedra ?? null) : null, registrar, desfazer, dispensar: () => setUltimo(null) }
}
