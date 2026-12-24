import { Fragment } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { acertoDoResultado } from '@/dominios/apostas/logica/acerto'
import { CASAS_RC, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import type { Penalidade } from '../../logica/penalidades'
import { useTextoPenalidades } from '../hooks/useTextoPenalidades'
import { TransferenciasAcerto } from './AcertoContas'

const corDo = (valor: number) => (valor < 0 ? 'ptd-negativo' : valor > 0 ? 'ptd-positivo' : undefined)

/**
 * Resultado final numa tabela só: pontos, uma, oka, final e, com aposta, o saldo em RC.
 * O que foge do comum (multa, W.O., atraso) ocupa uma linha embaixo do jogador.
 */
export default function TabelaResultado({
  linhas,
  nomeDe,
  penalidades,
  apostas,
}: {
  linhas: readonly ResultadoFinal[]
  nomeDe: (cadeira: Cadeira) => string
  penalidades?: readonly Penalidade[]
  /** Só quando a aposta está ligada. */
  apostas?: ConfigApostas
}) {
  const { t, numero, idioma } = useI18n()
  const textoPenalidades = useTextoPenalidades()
  // No MCR o total já é o ponto da mesa, sem uma nem oka.
  const comUma = useModoJogoAtual() !== 'mcr'
  // Sem oka na partida, a coluna (sempre 0) não aparece.
  const comOka = comUma && linhas.some((linha) => linha.oka !== 0)
  const comSinal = (valor: number) => `${valor > 0 ? '+' : ''}${numero(valor)}`
  const saldos = apostas ? acertoDoResultado(linhas, apostas).linhas : []
  const formatoRc = new Intl.NumberFormat(idioma, {
    minimumFractionDigits: CASAS_RC,
    maximumFractionDigits: CASAS_RC,
    signDisplay: 'exceptZero',
  })
  const colunas = 3 + (comUma ? 1 : 0) + (comOka ? 1 : 0) + (apostas ? 1 : 0)

  return (
    <div className="ptd-planilha">
      <table>
        <caption className="sr-only">{t('match.result.title')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('bets.colPlayer')}</th>
            <th scope="col">{t('match.cards.points')}</th>
            {comUma && <th scope="col">{t('tableConfig.umaLabel')}</th>}
            {comOka && <th scope="col">{t('tableConfig.okaLabel')}</th>}
            <th scope="col">{t('bets.colFinal')}</th>
            {apostas && <th scope="col">RC</th>}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => {
            const saldo = saldos.find(({ id }) => id === String(linha.cadeira))?.centavos ?? 0
            const nota = [
              linha.saiu && t('match.leftGame.tag'),
              linha.multa > 0 && t('match.result.penalty', { points: numero(linha.multa) }),
              textoPenalidades(penalidades, linha.cadeira),
              linha.atraso && t('tournament.wo.lateBy', { minutes: linha.atraso }),
            ]
              .filter(Boolean)
              .join(' · ')
            return (
              <Fragment key={linha.cadeira}>
                <tr className={nota ? 'ptd-planilha-com-nota' : undefined}>
                  <th scope="row">
                    <span className="ptd-planilha-lugar">
                      {t('match.result.place', { place: linha.colocacao })}
                    </span>{' '}
                    {nomeDe(linha.cadeira)}
                  </th>
                  <td>{numero(linha.pontosBrutos)}</td>
                  {comUma && <td>{comSinal(linha.uma)}</td>}
                  {comOka && <td>{comSinal(linha.oka)}</td>}
                  <td>
                    <strong className={corDo(linha.final)}>{comSinal(linha.final)}</strong>
                  </td>
                  {apostas && (
                    <td>
                      <strong className={corDo(saldo)}>{formatoRc.format(saldo / 10 ** CASAS_RC)}</strong>
                    </td>
                  )}
                </tr>
                {nota && (
                  <tr className="ptd-planilha-nota">
                    <td colSpan={colunas}>{nota}</td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
      {apostas && <TransferenciasAcerto linhas={linhas} apostas={apostas} nomeDe={nomeDe} />}
    </div>
  )
}
