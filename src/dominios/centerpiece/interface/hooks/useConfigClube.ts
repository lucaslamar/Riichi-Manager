import { useSyncExternalStore } from 'react'
import { localStorageDireto } from '@/compartilhado/persistencia/armazenamento'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import type { RegrasDoSorteio } from './useClube'

/** Regras do sorteio do clube, as mesmas no Riichi e no MCR (no MCR o Sanma não vale). */
export interface ConfigClube {
  /** Desligado: a mesa decide os ventos, e as mesas saem só com os nomes. */
  ventos: boolean
  /** Sobrar exatamente 3 vira uma mesa de Sanma, em vez de ficarem de fora. */
  sanma: boolean
  /** Cronômetro da rodada nas mesas sorteadas. Desligado por padrão. */
  cronometro: boolean
}

export const CHAVE_CONFIG_CLUBE = 'riichi-manager-clube-config-v1'
const PADRAO: ConfigClube = { ventos: true, sanma: false, cronometro: false }

const ouvintes = new Set<() => void>()
let atual: ConfigClube | null = null

function ler(): ConfigClube {
  try {
    const salvo = JSON.parse(localStorageDireto.ler(CHAVE_CONFIG_CLUBE) ?? 'null') as Partial<ConfigClube> | null
    return { ventos: salvo?.ventos !== false, sanma: salvo?.sanma === true, cronometro: salvo?.cronometro === true }
  } catch {
    return { ...PADRAO }
  }
}

function lerConfig(): ConfigClube {
  atual ??= ler()
  return atual
}

function gravar(mudanca: Partial<ConfigClube>) {
  atual = { ...lerConfig(), ...mudanca }
  localStorageDireto.gravar(CHAVE_CONFIG_CLUBE, JSON.stringify(atual))
  ouvintes.forEach((avisar) => avisar())
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

export function useConfigClube() {
  const config = useSyncExternalStore(assinar, lerConfig)
  return { config, mudarConfig: gravar }
}

/** As regras que o sorteio usa agora: no MCR não existe mesa de Sanma. */
export function useRegrasDoSorteio(): RegrasDoSorteio {
  const { config } = useConfigClube()
  const chines = useModoJogoAtual() === 'mcr'
  return { comVentos: config.ventos, sanma: config.sanma && !chines }
}
