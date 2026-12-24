import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import type { Penalidade } from '../../logica/penalidades'
import { useTextoPenalidades } from '../hooks/useTextoPenalidades'

/** Colocação, pontos brutos, uma/oka aplicados e pontuação final. */
export default function ListaResultado({
  linhas,
  nomeDe,
  penalidades,
}: {
  linhas: readonly ResultadoFinal[]
  nomeDe: (cadeira: Cadeira) => string
  penalidades?: readonly Penalidade[]
}) {
  const { t, numero } = useI18n()
  const textoPenalidades = useTextoPenalidades()
  const chines = useModoJogoAtual() === 'mcr'
  const comSinal = (valor: number) => `${valor > 0 ? '+' : ''}${numero(valor)}`

  return (
    <ol className="ptd-resultado-lista">
      {linhas.map((linha) => {
        const penalidade = textoPenalidades(penalidades, linha.cadeira)
        return (
          <li key={linha.cadeira}>
            <span className="ptd-resultado-lugar">
              {t('match.result.place', { place: linha.colocacao })}
            </span>
            <div className="ptd-resultado-dados">
              <strong>{nomeDe(linha.cadeira)}</strong>
              <span className="ptd-apoio">
                {chines
                  ? t('placar.mcr.qtdPontos', { pontos: numero(linha.pontosBrutos) })
                  : t('match.result.breakdown', {
                      raw: numero(linha.pontosBrutos),
                      uma: comSinal(linha.uma),
                      oka: comSinal(linha.oka),
                    })}
                {linha.multa > 0
                  ? ` · ${t('match.result.penalty', { points: numero(linha.multa) })}`
                  : ''}
              </span>
              {penalidade && <span className="ptd-apoio">{penalidade}</span>}
              {linha.saiu && <span className="ptd-apoio">{t('match.leftGame.tag')}</span>}
              {!!linha.atraso && (
                <span className="ptd-apoio">
                  {t('tournament.wo.lateBy', { minutes: linha.atraso })}
                </span>
              )}
            </div>
            <strong className={linha.final < 0 ? 'ptd-negativo' : 'ptd-positivo'}>
              {comSinal(linha.final)}
            </strong>
          </li>
        )
      })}
    </ol>
  )
}
