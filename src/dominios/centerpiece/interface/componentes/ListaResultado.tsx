import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { acertoDoResultado } from '@/dominios/apostas/logica/acerto'
import { formatarDinheiro, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import type { Penalidade } from '../../logica/penalidades'
import { useTextoPenalidades } from '../hooks/useTextoPenalidades'
import { TransferenciasAcerto } from './AcertoContas'

const corDo = (valor: number) => (valor < 0 ? 'ptd-negativo' : valor > 0 ? 'ptd-positivo' : undefined)

/**
 * Resultado final em lista agrupada: nome e pontuação final em destaque, a conta
 * embaixo e, com aposta, o saldo em RC e quem paga quem no grupo seguinte.
 */
export default function ListaResultado({
  linhas,
  nomeDe,
  penalidades,
  apostas,
  aoEditarAposta,
}: {
  linhas: readonly ResultadoFinal[]
  nomeDe: (cadeira: Cadeira) => string
  penalidades?: readonly Penalidade[]
  /** Só quando a aposta está ligada. */
  apostas?: ConfigApostas
  /** Linha da aposta no fim da lista, para adicionar ou editar. */
  aoEditarAposta?: () => void
}) {
  const { t, numero, idioma } = useI18n()
  const textoPenalidades = useTextoPenalidades()
  // No MCR o total já é o ponto da mesa, sem uma nem oka.
  const comUma = useModoJogoAtual() !== 'mcr'
  const comSinal = (valor: number) => `${valor > 0 ? '+' : ''}${numero(valor)}`
  const saldos = apostas ? acertoDoResultado(linhas, apostas).linhas : []

  return (
    <div className="ptd-grupos">
      <ol className="ptd-grupo">
        {linhas.map((linha) => {
          const saldo = saldos.find(({ id }) => id === String(linha.cadeira))?.centavos ?? 0
          const conta = [
            t('match.cards.pointsSpoken', { points: numero(linha.pontosBrutos) }),
            comUma && `${t('tableConfig.umaLabel')}\u00a0${comSinal(linha.uma)}`,
            comUma && linha.oka !== 0 && `${t('tableConfig.okaLabel')}\u00a0${comSinal(linha.oka)}`,
          ]
          const nota = [
            linha.saiu && t('match.leftGame.tag'),
            linha.multa > 0 && t('match.result.penalty', { points: numero(linha.multa) }),
            textoPenalidades(penalidades, linha.cadeira),
            linha.atraso && t('tournament.wo.lateBy', { minutes: linha.atraso }),
          ].filter(Boolean)
          return (
            <li key={linha.cadeira} className="ptd-grupo-linha">
              <span className="ptd-resultado-lugar">
                {t('match.result.place', { place: linha.colocacao })}
              </span>
              <div className="ptd-resultado-dados">
                <strong>{nomeDe(linha.cadeira)}</strong>
                <span className="ptd-apoio">{conta.filter(Boolean).join(' · ')}</span>
                {nota.length > 0 && <span className="ptd-apoio">{nota.join(' · ')}</span>}
              </div>
              <div className="ptd-resultado-valores">
                <strong className={corDo(linha.final)}>{comSinal(linha.final)}</strong>
                {apostas && (
                  <span className="ptd-apoio">
                    {`${saldo > 0 ? '+' : ''}${formatarDinheiro(saldo, idioma)}`}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {apostas && <TransferenciasAcerto linhas={linhas} apostas={apostas} nomeDe={nomeDe} />}
      {aoEditarAposta && (
        <div className="ptd-grupo">
          <button
            type="button"
            className="ptd-grupo-linha"
            aria-haspopup="dialog"
            onClick={aoEditarAposta}
          >
            <span>{t(apostas ? 'bets.edit' : 'bets.add')}</span>
            <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
