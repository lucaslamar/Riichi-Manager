import { useSyncExternalStore } from 'react'
import { localStorageDireto } from '@/compartilhado/persistencia/armazenamento'

/** O timer do torneio começa com som. O cronômetro do clube, que não tem fim, começa mudo. */
const SONS = {
  timer: { chave: 'riichi-manager-som-timer-v1', padrao: 'sim' },
  cronometro: { chave: 'riichi-manager-som-cronometro-v1', padrao: 'nao' },
} as const

const ouvintes = new Set<() => void>()

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

/** Som do relógio neste aparelho, um para cada tipo. */
export function useSomRelogio(tipo: keyof typeof SONS) {
  const { chave, padrao } = SONS[tipo]
  const mudo = useSyncExternalStore(assinar, () => (localStorageDireto.ler(chave) ?? padrao) !== 'sim')
  const alternarSom = () => {
    localStorageDireto.gravar(chave, mudo ? 'sim' : 'nao')
    ouvintes.forEach((avisar) => avisar())
  }
  return { mudo, alternarSom }
}
