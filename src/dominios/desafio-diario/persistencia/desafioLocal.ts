import { mesDaData } from '../logica/desafio'
import { interpretarHistorico } from '../logica/historico'
import { desafiosDaReserva } from '../logica/reserva'
import type { ArquivoMes, Desafio, HistoricoDesafio, RegistroDia } from '../logica/tipos'

/**
 * O Desafio do dia guarda cada dia jogado em `riichi-desafio-v1` (spec
 * centro-treinamento.md, "Storage"). É progresso: nunca é apagado, e vai no
 * arquivo de progresso do Perfil.
 */
export const CHAVE_DESAFIO = 'riichi-desafio-v1'

/** Datas do banco (`public/desafios/indice.json`). Fora delas, os desafios são montados na hora. */
export const INICIO_BANCO = '2026-12-01'
export const FIM_BANCO = '2031-11-30'

let memoria: HistoricoDesafio | undefined
const ouvintes = new Set<() => void>()

export function lerHistoricoDesafio(): HistoricoDesafio {
  if (memoria === undefined) {
    try {
      memoria = interpretarHistorico(JSON.parse(window.localStorage.getItem(CHAVE_DESAFIO) ?? '{}'))
    } catch {
      memoria = {}
    }
  }
  return memoria
}

function gravar(historico: HistoricoDesafio) {
  memoria = historico
  try {
    window.localStorage.setItem(CHAVE_DESAFIO, JSON.stringify(historico))
  } catch {
    // Sem armazenamento: o dia vale só enquanto o app está aberto.
  }
  ouvintes.forEach((ouvinte) => ouvinte())
}

export function salvarDia(data: string, registro: RegistroDia) {
  gravar({ ...lerHistoricoDesafio(), [data]: registro })
}

/** Importar progresso: troca o histórico inteiro pelo do arquivo. */
export function substituirHistoricoDesafio(historico: HistoricoDesafio) {
  gravar(historico)
}

export function assinarHistoricoDesafio(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

/** Só para os testes. */
export function reiniciarMemoriaDesafio() {
  memoria = undefined
}

export const dentroDoBanco = (data: string) => data >= INICIO_BANCO && data <= FIM_BANCO

const meses = new Map<string, Promise<ArquivoMes>>()

/** Só o arquivo do mês da data, guardado na memória depois da primeira vez. */
function carregarMes(mes: string): Promise<ArquivoMes> {
  let pedido = meses.get(mes)
  if (!pedido) {
    pedido = fetch(`${import.meta.env.BASE_URL}desafios/${mes}.json`).then((resposta) => {
      if (!resposta.ok) throw new Error(`Desafios de ${mes} indisponíveis`)
      return resposta.json() as Promise<ArquivoMes>
    })
    pedido.catch(() => meses.delete(mes))
    meses.set(mes, pedido)
  }
  return pedido
}

export interface DiaDeDesafios {
  desafios: Desafio[]
  /** Montados na hora (fora do banco): a tela avisa "Novos desafios em breve". */
  reserva: boolean
}

export async function carregarDia(data: string): Promise<DiaDeDesafios> {
  if (!dentroDoBanco(data)) return { desafios: desafiosDaReserva(data), reserva: true }
  const arquivo = await carregarMes(mesDaData(data))
  const desafios = arquivo.dias?.[data]
  if (!Array.isArray(desafios) || desafios.length === 0)
    return { desafios: desafiosDaReserva(data), reserva: true }
  return { desafios, reserva: false }
}
