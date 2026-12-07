import { interpretarHistorico } from '@/dominios/desafio-diario/logica/historico'
import type { HistoricoDesafio } from '@/dominios/desafio-diario/logica/tipos'
import { interpretarPerfil, type PerfilJogador } from './perfil'

/**
 * Arquivo de progresso, para levar o Perfil a outro aparelho: o perfil (nome,
 * XP, conquistas), o progresso do Tutorial, os dias do Desafio do dia e os números do Treino. É separado do backup de partidas
 * (`services/backup`). Puro: quem lê e grava é `persistencia/progressoLocal.ts`.
 *
 * Mudou a forma de um jeito que versões antigas não entendem? Sobe `VERSAO_ARQUIVO`.
 */
const MARCA = 'riichi-manager-progresso'
const VERSAO_ARQUIVO = 1

export interface ArquivoProgresso {
  app: typeof MARCA
  versao: number
  appVersion: string
  exportadoEm: string
  perfil: PerfilJogador
  /** O que o Tutorial salva (página e módulos concluídos), como está no aparelho. */
  tutorial: Record<string, unknown> | null
  /** Dias jogados do Desafio do dia (`riichi-desafio-v1`). Arquivos antigos não têm. */
  desafio?: HistoricoDesafio
  /** Números do Treino (`riichi-treino-v1`, hoje os do Simulador). Arquivos antigos não têm. */
  treino?: Record<string, unknown>
}

export type ErroProgresso = 'naoEhJson' | 'naoEhProgresso' | 'versaoNova' | 'corrompido'
type ValidacaoProgresso = { ok: true; progresso: ArquivoProgresso } | { ok: false; erro: ErroProgresso }

export function montarProgresso(
  perfil: PerfilJogador,
  tutorial: Record<string, unknown> | null,
  appVersion: string,
  agora: Date,
  desafio?: HistoricoDesafio,
  treino?: Record<string, unknown> | null,
): ArquivoProgresso {
  return {
    app: MARCA,
    versao: VERSAO_ARQUIVO,
    appVersion,
    exportadoEm: agora.toISOString(),
    perfil,
    tutorial,
    ...(desafio && { desafio }),
    ...(treino && { treino }),
  }
}

/** `riichi-manager-progresso-AAAA-MM-DD.json`, com a data local. */
export function nomeDoArquivoProgresso(agora: Date): string {
  const doisDigitos = (numero: number) => String(numero).padStart(2, '0')
  const data = `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
  return `${MARCA}-${data}.json`
}

const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)

export function validarProgresso(texto: string): ValidacaoProgresso {
  let lido: unknown
  try {
    lido = JSON.parse(texto)
  } catch {
    return { ok: false, erro: 'naoEhJson' }
  }
  if (!ehObjeto(lido) || lido.app !== MARCA) return { ok: false, erro: 'naoEhProgresso' }
  if (typeof lido.versao !== 'number' || lido.versao > VERSAO_ARQUIVO) return { ok: false, erro: 'versaoNova' }
  const perfil = interpretarPerfil(lido.perfil)
  const tutorial = lido.tutorial ?? null
  if (!perfil || typeof lido.exportadoEm !== 'string' || (tutorial !== null && !ehObjeto(tutorial))) {
    return { ok: false, erro: 'corrompido' }
  }
  return {
    ok: true,
    progresso: {
      app: MARCA,
      versao: lido.versao,
      appVersion: typeof lido.appVersion === 'string' ? lido.appVersion : '',
      exportadoEm: lido.exportadoEm,
      perfil,
      tutorial,
      ...(ehObjeto(lido.desafio) && { desafio: interpretarHistorico(lido.desafio) }),
      ...(ehObjeto(lido.treino) && { treino: lido.treino }),
    },
  }
}
