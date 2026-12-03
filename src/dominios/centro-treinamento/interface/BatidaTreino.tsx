import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { ehOya } from '../logica/batida'
import type { Batida } from '../logica/tipos'

const VENTOS = ['east', 'south', 'west', 'north']

/**
 * Mão pronta do Yaku e dos Pontos: o contexto (ron ou tsumo, ventos, Riichi), as
 * 13 pedras, a pedra da batida à parte e os indicadores de dora.
 */
export function BatidaTreino({ batida }: { batida: Batida }) {
  const { t } = useI18n()
  const pedras = parseMao(batida.mao)
  const vencedora = pedras.lastIndexOf(batida.pedraVencedora)
  const mao = pedras.filter((_, indice) => indice !== vencedora)
  const vento = (pedra: string) => t(`winds.${VENTOS[Number(pedra[0]) - 1]}`)

  return (
    <div className="treino-batida">
      <ul className="treino-contexto">
        <li className="destaque">{t(`calculator.${batida.vitoria}`)}</li>
        {batida.riichi && <li className="destaque">{t('calculator.riichi')}</li>}
        <li>
          {t('calculator.roundWind')}: {vento(batida.ventoRodada)}
        </li>
        <li>
          {t('calculator.seatWind')}: {vento(batida.ventoAssento)}
          {ehOya(batida) && ` · ${t('match.card.dealer')}`}
        </li>
      </ul>
      <div className="treino-mao" role="img" aria-label={mao.map(nomePedraAcessivel).join(', ')}>
        {mao.map((pedra, indice) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
          <PedraYaku key={indice} pedra={pedra} />
        ))}
      </div>
      <dl className="treino-indicadores">
        <div>
          <dt>{t('training.session.winningTile')}</dt>
          <dd>
            <PedraYaku pedra={batida.pedraVencedora} />
          </dd>
        </div>
        <div>
          <dt>{t('training.session.doraIndicator')}</dt>
          <dd>
            <PedraYaku pedra={batida.indicadorDora} />
          </dd>
        </div>
        {batida.indicadorUra && (
          <div>
            <dt>{t('training.session.uraIndicator')}</dt>
            <dd>
              <PedraYaku pedra={batida.indicadorUra} />
            </dd>
          </div>
        )}
      </dl>
    </div>
  )
}
