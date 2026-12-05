import { aleatorioComSemente } from '@/compartilhado/sorteio/semente'
import {
  perguntaDePontos,
  perguntaDosYaku,
  resultadoDaBatida,
} from '@/dominios/centro-treinamento/logica/batida'
import { perguntaDaMao } from '@/dominios/centro-treinamento/logica/sessao'
import { ehBatida, type Desafio, type PerguntaDesafio } from './tipos'

const guardadas = new Map<string, PerguntaDesafio>()

/**
 * A pergunta do desafio, montada como a do Treino: a resposta sai do motor do
 * analisador (Resolução) ou do motor da Calculadora (Batida), e a lista de Yaku
 * e as opções de pagamento são sorteadas com a id do desafio, iguais para todos.
 * A dificuldade é a do banco (a rampa da semana).
 */
export function perguntaDoDesafio(desafio: Desafio): PerguntaDesafio {
  const chave = `${desafio.id}:${desafio.mao}`
  const guardada = guardadas.get(chave)
  if (guardada) return guardada
  let pergunta: PerguntaDesafio
  if (ehBatida(desafio)) {
    const calculada = { batida: desafio, resultado: resultadoDaBatida(desafio) }
    const aleatorio = aleatorioComSemente(desafio.id)
    pergunta =
      desafio.tipo === 'yaku'
        ? {
            tipo: 'yaku',
            dificuldade: desafio.dificuldade,
            mao: desafio.mao,
            batida: desafio,
            yaku: perguntaDosYaku(calculada, aleatorio),
          }
        : { ...perguntaDePontos(calculada, aleatorio), dificuldade: desafio.dificuldade }
  } else {
    pergunta = { ...perguntaDaMao(desafio.tipo, desafio), dificuldade: desafio.dificuldade }
  }
  guardadas.set(chave, pergunta)
  return pergunta
}
