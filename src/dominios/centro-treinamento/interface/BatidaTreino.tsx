import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import '@/dominios/calculadora-mao/interface/modais/resultado/modal-resultado.css'
import { doraDoIndicador, ehOya } from '../logica/batida'
import type { Batida } from '../logica/tipos'
import { ListaYakuTreino } from './ListaYakuTreino'

const VENTOS = ['east', 'south', 'west', 'north']

/** Como na Calculadora: o indicador aberto e os outros 4 virados. */
const INDICADORES_NA_PAREDE = 5

function Indicadores({ rotulo, indicador, mostrarDora }: { rotulo: string; indicador: string; mostrarDora: string | null }) {
  return (
    <div className="linha-indicadores-resultado">
      <strong>{rotulo}</strong>
      <span className="tiles-indicadores-resultado">
        <span className="chip-pedra mini">
          <PedraSvg pedra={indicador} />
        </span>
        {Array.from({ length: INDICADORES_NA_PAREDE - 1 }, (_, indice) => (
          <span key={indice} className="chip-pedra mini indicador-fechado">
            <PedraSvg virada />
          </span>
        ))}
      </span>
      {mostrarDora && <span className="treino-dora-real">{mostrarDora}</span>}
    </div>
  )
}

/**
 * Mão pronta do Yaku e dos Pontos: as condições em etiquetas (cor só nas de
 * situação: Riichi e Tsumo), as 13 pedras numa linha só, separadas por naipe, a
 * pedra da batida no fim com borda rosa e "Tsumo" ou "Ron", os indicadores no
 * jeito da Calculadora e, nos Pontos, os Yaku da mão sem o han.
 */
export function BatidaTreino({
  batida,
  mostrarDora,
  yaku,
}: {
  batida: Batida
  mostrarDora: boolean
  yaku?: string[]
}) {
  const { t } = useI18n()
  const pedras = parseMao(batida.mao)
  const vencedora = pedras.lastIndexOf(batida.pedraVencedora)
  const mao = pedras.filter((_, indice) => indice !== vencedora)
  const vento = (pedra: string) => t(`winds.${VENTOS[Number(pedra[0]) - 1]}`)
  const vitoria = t(`calculator.${batida.vitoria}`)
  const dora = (indicador: string, chave: string) =>
    mostrarDora ? t(chave, { tile: nomePedraAcessivel(doraDoIndicador(indicador)) }) : null

  return (
    <div className="treino-batida modal-resultado">
      <ul className="treino-contexto">
        {batida.riichi && <li className="situacao">{t('calculator.riichi')}</li>}
        <li className={batida.vitoria === 'tsumo' ? 'situacao' : undefined}>{vitoria}</li>
        <li>{t('training.hand.winds', { round: vento(batida.ventoRodada), seat: vento(batida.ventoAssento) })}</li>
        <li>{t(ehOya(batida) ? 'training.hand.dealer' : 'training.hand.nonDealer')}</li>
        {batida.honba > 0 && <li>{t('training.hand.honba', { n: batida.honba })}</li>}
        {(batida.varetas ?? 0) > 0 && <li>{t('training.hand.sticks', { n: batida.varetas ?? 0 })}</li>}
      </ul>
      <div
        className="treino-mao-linha"
        role="img"
        aria-label={t('training.hand.label', {
          tiles: mao.map(nomePedraAcessivel).join(', '),
          win: vitoria,
          tile: nomePedraAcessivel(batida.pedraVencedora),
        })}
      >
        {mao.map((pedra, indice) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
            key={indice}
            className={`treino-pedra-linha${indice > 0 && mao[indice - 1][1] !== pedra[1] ? ' novo-naipe' : ''}`}
          >
            <PedraYaku pedra={pedra} />
          </span>
        ))}
        <span className="treino-pedra-linha treino-pedra-batida">
          <PedraYaku pedra={batida.pedraVencedora} />
          <span className="treino-pedra-batida-rotulo" aria-hidden="true">
            {vitoria}
          </span>
        </span>
      </div>
      <div className="indicadores-resultado">
        <Indicadores
          rotulo={t('calculator.doraIndicators')}
          indicador={batida.indicadorDora}
          mostrarDora={dora(batida.indicadorDora, 'training.hand.dora')}
        />
        {batida.indicadorUra && (
          <Indicadores
            rotulo={t('calculator.uraDoraIndicators')}
            indicador={batida.indicadorUra}
            mostrarDora={dora(batida.indicadorUra, 'training.hand.uraDora')}
          />
        )}
      </div>
      {yaku && <ListaYakuTreino linhas={yaku.map((nome) => [nome, null])} />}
    </div>
  )
}
