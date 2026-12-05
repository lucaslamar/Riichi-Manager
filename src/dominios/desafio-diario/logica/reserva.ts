import { aleatorioComSemente } from '@/compartilhado/sorteio/semente'
import { gerarBatida } from '@/dominios/centro-treinamento/logica/batida'
import {
  gerarDescarte,
  gerarEsperas,
  gerarShanten,
  gerarUkeire,
  type Aleatorio,
} from '@/dominios/centro-treinamento/logica/geradores'
import type { Dificuldade } from '@/dominios/centro-treinamento/logica/tipos'
import type { Desafio, TipoDesafio } from './tipos'

/**
 * Desafio do dia fora do banco (antes de 2026-12-01 ou depois de 2031-11-30):
 * as mãos saem dos geradores do Treino na hora, com a data como semente, então
 * todo mundo na mesma data recebe o mesmo dia. Mesma composição e mesma rampa
 * da semana do banco.
 */

/** Rampa da semana (spec): segunda e terça fácil, quarta a sexta médio, sábado e domingo difícil. */
export function dificuldadeDoDia(data: string): Dificuldade {
  const [ano, mes, dia] = data.split('-').map(Number)
  const semana = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()
  if (semana === 1 || semana === 2) return 1
  if (semana >= 3 && semana <= 5) return 2
  return 3
}

export const COMPOSICAO: [TipoDesafio, number][] = [
  ['esperas', 2],
  ['shanten', 1],
  ['ukeire', 1],
  ['descarte', 2],
  ['yaku', 2],
  ['pontuacao', 2],
]

const MAO_DO_TIPO: Record<
  'esperas' | 'shanten' | 'ukeire' | 'descarte',
  (aleatorio: Aleatorio) => { mao: string }
> = {
  esperas: gerarEsperas,
  shanten: gerarShanten,
  ukeire: gerarUkeire,
  descarte: gerarDescarte,
}

function gerar(
  aleatorio: Aleatorio,
  tipo: TipoDesafio,
  id: string,
  dificuldade: Dificuldade,
): Desafio {
  if (tipo === 'yaku' || tipo === 'pontuacao') {
    return { ...gerarBatida(aleatorio).batida, id, tipo, dificuldade }
  }
  return { id, tipo, dificuldade, mao: MAO_DO_TIPO[tipo](aleatorio).mao }
}

/** Os 10 desafios da data, montados na hora, sem repetir mão no dia. */
export function desafiosDaReserva(data: string): Desafio[] {
  const aleatorio = aleatorioComSemente(`riichi-manager-${data}`)
  const dificuldade = dificuldadeDoDia(data)
  const prefixo = data.split('-').join('')
  const vistas = new Set<string>()
  const lista: Desafio[] = []
  for (const [tipo, quantos] of COMPOSICAO) {
    for (let vez = 0; vez < quantos; vez++) {
      const id = `${prefixo}-${String(lista.length + 1).padStart(2, '0')}`
      let desafio = gerar(aleatorio, tipo, id, dificuldade)
      while (vistas.has(desafio.mao)) desafio = gerar(aleatorio, tipo, id, dificuldade)
      vistas.add(desafio.mao)
      lista.push(desafio)
    }
  }
  return lista
}
