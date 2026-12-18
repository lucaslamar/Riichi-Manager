import type { ModoJogo } from '../../../compartilhado/modo-jogo/tipos'
import type { ArmazenamentoChaveValor } from '../../../compartilhado/persistencia/armazenamento'
import { normalizarSimples, SIMPLES_INICIAL, type EstadoSimples } from '../logica/centerpieceSimples'
import { lerApostas } from '../../apostas/logica/apostas'
import { normalizarConfig } from '../logica/configMesa'
import { migrarMesaAntiga } from '../logica/migrarMesaAntiga'
import type { Partida } from '../logica/partida'
import { pausarVez } from '../logica/vez'

const CHAVE_PARTIDAS = 'riichi-manager-partidas'
const CHAVE_MESA_ANTIGA = 'riichi-manager-centerpiece'
// Uma mesa por modo: o honba e o Sanma do Riichi não passam para o Chinês.
const CHAVES_SIMPLES: Record<ModoJogo, string> = {
  riichi: 'riichi-manager-centerpiece-simples',
  mcr: 'riichi-manager-centerpiece-simples-mcr',
}

const VERSAO = 1
/** Preferência da visualização em lista, que saiu do app. */
const CHAVE_MODO_ANTIGA = 'riichi-manager-modo-mesa'

interface ContextoMigracao {
  idDoNome: (nomes: string[]) => string[]
  gerarId: () => string
  agora: number
}

/**
 * Lista salva. Na primeira vez sem ela, migra a mesa antiga; a chave antiga fica
 * intacta como cópia de segurança. Um timer que contava ao fechar volta parado.
 */
export function carregarPartidas(
  armazenamento: ArmazenamentoChaveValor,
  migracao: ContextoMigracao,
): Partida[] {
  const salvo = armazenamento.ler(CHAVE_PARTIDAS)
  if (salvo) {
    try {
      const lido = JSON.parse(salvo) as { partidas?: Partida[] }
      if (Array.isArray(lido.partidas)) {
        return lido.partidas.map(({ apostas, ...partida }) => ({
          ...partida,
          // Sem o campo ou com valor que não dá para ler, fica sem aposta.
          ...(lerApostas(apostas) ? { apostas: lerApostas(apostas) } : {}),
          // Dados antigos: preset que saiu e campos novos não podem quebrar nada.
          config: normalizarConfig(partida.config),
          vez: pausarVez(partida.vez, migracao.agora),
        }))
      }
    } catch {
      return []
    }
  }

  const migrada = migrarMesaAntiga(armazenamento.ler(CHAVE_MESA_ANTIGA), migracao.idDoNome, {
    gerarId: migracao.gerarId,
    agora: new Date(migracao.agora).toISOString(),
  })
  const partidas = migrada ? [migrada] : []
  salvarPartidas(armazenamento, partidas)
  return partidas
}


export function limparPreferenciasAntigas(armazenamento: ArmazenamentoChaveValor) {
  armazenamento.remover?.(CHAVE_MODO_ANTIGA)
}

export function salvarPartidas(armazenamento: ArmazenamentoChaveValor, partidas: Partida[]) {
  armazenamento.gravar(CHAVE_PARTIDAS, JSON.stringify({ versao: VERSAO, partidas }))
}

export function carregarSimples(
  armazenamento: ArmazenamentoChaveValor,
  modo: ModoJogo = 'riichi',
): EstadoSimples {
  const salvo = armazenamento.ler(CHAVES_SIMPLES[modo])
  if (!salvo) return SIMPLES_INICIAL
  try {
    return normalizarSimples((JSON.parse(salvo) as { estado?: unknown }).estado)
  } catch {
    return SIMPLES_INICIAL
  }
}

export function salvarSimples(
  armazenamento: ArmazenamentoChaveValor,
  estado: EstadoSimples,
  modo: ModoJogo = 'riichi',
) {
  armazenamento.gravar(CHAVES_SIMPLES[modo], JSON.stringify({ versao: VERSAO, estado }))
}
