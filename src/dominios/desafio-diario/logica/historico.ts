import type { HistoricoDesafio, RegistroDia, RespostaGuardada, Resultado } from './tipos'

/**
 * Lê o histórico salvo (`riichi-desafio-v1`) sem confiar no formato: dias com
 * campos errados ficam de fora, o resto continua. Puro, para o import e os testes.
 */
const RESULTADOS: Resultado[] = ['certa', 'aceitavel', 'errada']
const DATA = /^\d{4}-\d{2}-\d{2}$/

const ehNumero = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isFinite(valor)

function lerResposta(valor: unknown): RespostaGuardada[] {
  const resposta = valor as RespostaGuardada
  if (typeof valor !== 'object' || valor === null || typeof resposta.id !== 'string') return []
  if (!RESULTADOS.includes(resposta.resultado)) return []
  return [{ id: resposta.id, resposta: resposta.resposta, resultado: resposta.resultado }]
}

function lerRegistro(valor: unknown): RegistroDia | null {
  const registro = valor as RegistroDia
  if (typeof valor !== 'object' || valor === null) return null
  if (
    !ehNumero(registro.acertos) ||
    !ehNumero(registro.tempoMs) ||
    !Array.isArray(registro.respostas)
  )
    return null
  return {
    acertos: Math.max(0, registro.acertos),
    tempoMs: Math.max(0, registro.tempoMs),
    respostas: registro.respostas.flatMap(lerResposta),
    concluido: registro.concluido === true,
    ...(ehNumero(registro.total) && { total: registro.total }),
  }
}

export function interpretarHistorico(salvo: unknown): HistoricoDesafio {
  if (typeof salvo !== 'object' || salvo === null || Array.isArray(salvo)) return {}
  const historico: HistoricoDesafio = {}
  for (const [data, valor] of Object.entries(salvo)) {
    if (!DATA.test(data)) continue
    const registro = lerRegistro(valor)
    if (registro) historico[data] = registro
  }
  return historico
}
