import { useMemo } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { dataCurta, tempoCurto } from '../logica/desafio'
import { calendarioDoHistorico, resumoDoHistorico, SEMANAS_DO_CALENDARIO } from '../logica/resumo'
import { useHistoricoDesafio } from './useDesafioDia'

/**
 * Histórico pessoal do Desafio do dia: os números (dias, notas, tempos e
 * sequências) e o calendário das últimas semanas, com a cor pela nota do dia.
 */
export function PainelHistorico({ hoje }: { hoje: string }) {
  const { t, numero } = useI18n()
  const historico = useHistoricoDesafio()
  const resumo = useMemo(() => resumoDoHistorico(historico, hoje), [historico, hoje])
  const colunas = useMemo(() => calendarioDoHistorico(historico, hoje), [historico, hoje])
  const nota = (valor: number | null) => (valor === null ? '—' : numero(Math.round(valor * 10) / 10))
  const tempo = (valor: number | null) => (valor === null ? '—' : tempoCurto(valor))

  const numeros: [string, string][] = [
    ['daily.history.days', numero(resumo.dias)],
    ['daily.history.streak', numero(resumo.sequenciaAtual)],
    ['daily.history.bestStreak', numero(resumo.melhorSequencia)],
    ['daily.history.averageScore', nota(resumo.mediaPontos)],
    ['daily.history.bestScore', nota(resumo.melhorNota)],
    ['daily.history.bestTime', tempo(resumo.melhorTempoMs)],
    ['daily.history.averageTime', tempo(resumo.tempoMedioMs)],
  ]
  const jogadosNoCalendario = colunas.flat().filter(({ registro }) => registro?.concluido).length

  return (
    <div className="desafio-historico">
      <dl className="desafio-numeros">
        {numeros.map(([chave, valor]) => (
          <div key={chave}>
            <dt>{t(chave)}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <div
        className="desafio-calendario"
        role="img"
        aria-label={t('daily.history.calendar', { n: SEMANAS_DO_CALENDARIO, days: jogadosNoCalendario })}
      >
        {colunas.map((semana) => (
          <div key={semana[0].data} className="desafio-calendario-semana">
            {semana.map(({ data, nivel, registro }) => (
              <span
                key={data}
                className={`desafio-calendario-dia nivel-${nivel}${data === hoje ? ' hoje' : ''}`}
                title={
                  registro
                    ? t('daily.history.cell', {
                        date: dataCurta(data),
                        score: numero(registro.acertos),
                        total: numero(registro.total ?? 10),
                      })
                    : dataCurta(data)
                }
              />
            ))}
          </div>
        ))}
      </div>
      <p className="desafio-calendario-legenda" aria-hidden="true">
        <span>{t('daily.history.less')}</span>
        {[0, 2, 3, 4, 5].map((nivel) => (
          <span key={nivel} className={`desafio-calendario-dia nivel-${nivel}`} />
        ))}
        <span>{t('daily.history.more')}</span>
      </p>
    </div>
  )
}
