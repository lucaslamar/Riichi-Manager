import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useAgora } from '@/compartilhado/interface/hooks/useAgora'
import type { Partida } from '@/dominios/centerpiece/logica/partida'
import { relogioComecou, relogioDaRodada } from '../../logica/mesas'
import { ALERTA_SEGUNDOS, acabou, estaRodando, formatarRelogio, segundosRestantes } from '../../logica/relogio'
import { useAlarmeRelogio } from '../hooks/useAlarmeRelogio'
import { useTorneios } from '../hooks/useTorneios'
import '../torneio.css'

type Vinculo = Pick<NonNullable<Partida['vinculoTorneio']>, 'torneioId' | 'rodada'>

function useRelogioRodada({ torneioId, rodada: indice }: Vinculo) {
  const { torneios } = useTorneios()
  const torneio = torneios.find((item) => item.id === torneioId)
  const rodada = torneio?.rodadas.find((item) => item.numero === indice + 1)
  const relogio = torneio && rodada ? relogioDaRodada(torneio, rodada) : null
  const rodando = !!relogio && estaRodando(relogio)
  const agora = useAgora(rodando)
  return { relogio, rodando, agora, esgotado: !!relogio && acabou(relogio, agora) }
}

/** O tempo da rodada, só para ler, enquanto o organizador registra. Some antes de o relógio começar. */
export default function TempoRodada({ vinculo }: { vinculo: Vinculo }) {
  const { t } = useI18n()
  const { relogio, rodando, agora, esgotado } = useRelogioRodada(vinculo)
  if (!relogio || !relogioComecou(relogio)) return null

  const segundos = segundosRestantes(relogio, agora)
  const estado = esgotado
    ? t('tournament.tables.timeUp')
    : rodando
      ? t('tournament.tables.round', { round: vinculo.rodada + 1 })
      : t('tournament.clock.paused')
  const classe = esgotado ? ' trn-tempo-rodada--esgotado' : segundos <= ALERTA_SEGUNDOS ? ' trn-tempo-rodada--alerta' : ''
  return (
    <span className={`trn-tempo-rodada${classe}`} title={estado}>
      <i className={`fas ${esgotado ? 'fa-hourglass-end' : rodando ? 'fa-clock' : 'fa-pause'}`} aria-hidden="true" />
      <span className="sr-only">{esgotado ? `${estado} ` : `${estado}: `}</span>
      <span role="timer">{formatarRelogio(segundos)}</span>
    </span>
  )
}

/** Toca o alarme da rodada longe da tela das mesas. */
export function AlarmeRodada({ vinculo }: { vinculo: Vinculo }) {
  const { t } = useI18n()
  const { relogio, rodando, agora, esgotado } = useRelogioRodada(vinculo)
  useAlarmeRelogio(relogio, agora)
  return (
    <span className="sr-only" aria-live="polite">
      {rodando && esgotado ? t('tournament.tables.timeUp') : ''}
    </span>
  )
}
