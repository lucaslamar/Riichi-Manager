import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import '@/dominios/calculadora-mao/interface/modais/resultado/modal-resultado.css'
import { ehOya } from '../logica/batida'
import type { Batida } from '../logica/tipos'
import { ListaYakuTreino } from './ListaYakuTreino'

const VENTOS = ['east', 'south', 'west', 'north']

/** Pilhas do muro morto, como na Calculadora: a do indicador e as outras 4 viradas. */
const PILHAS_DO_MURO = 5

function FileiraDoMuro({ indicador, rotulo }: { indicador: string; rotulo: string }) {
  return (
    <span className="tiles-indicadores-resultado">
      <span className="chip-pedra mini" role="img" aria-label={`${rotulo}: ${nomePedraAcessivel(indicador)}`}>
        <PedraSvg pedra={indicador} />
      </span>
      {Array.from({ length: PILHAS_DO_MURO - 1 }, (_, indice) => (
        <span key={indice} className="chip-pedra mini indicador-fechado" aria-hidden="true">
          <PedraSvg virada />
        </span>
      ))}
    </span>
  )
}

/**
 * Só o indicador de dora fica sozinho. Com o de Ura-dora, os dois vão no mesmo
 * muro, o Ura embaixo do de dora, como na mesa (pedido do usuário em 03/12/2026).
 */
function Indicadores({ dora, ura }: { dora: string; ura?: string }) {
  const { t } = useI18n()
  const rotuloDora = t('calculator.doraIndicators')
  return (
    <div className="indicadores-resultado treino-indicadores">
      <div className="linha-indicadores-resultado">
        <strong>{rotuloDora}</strong>
        {ura ? (
          <span className="treino-muro">
            <FileiraDoMuro indicador={dora} rotulo={rotuloDora} />
            <FileiraDoMuro indicador={ura} rotulo={t('calculator.uraDoraIndicators')} />
          </span>
        ) : (
          <span className="tiles-indicadores-resultado">
            <span className="chip-pedra mini" role="img" aria-label={`${rotuloDora}: ${nomePedraAcessivel(dora)}`}>
              <PedraSvg pedra={dora} />
            </span>
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Mão pronta do Yaku e dos Pontos: as condições em etiquetas (cor só nas de
 * situação: Riichi e Tsumo), as pedras grandes como nos outros modos (7 por
 * linha em pé), a pedra da batida no fim com borda rosa e "Tsumo" ou "Ron", os
 * indicadores no jeito da Calculadora e, nos Pontos, os Yaku da mão sem o han.
 */
export function BatidaTreino({
  batida,
  yaku,
}: {
  batida: Batida
  yaku?: string[]
}) {
  const { t } = useI18n()
  const pedras = parseMao(batida.mao)
  const vencedora = pedras.lastIndexOf(batida.pedraVencedora)
  const mao = pedras.filter((_, indice) => indice !== vencedora)
  const vento = (pedra: string) => t(`winds.${VENTOS[Number(pedra[0]) - 1]}`)
  const vitoria = t(`calculator.${batida.vitoria}`)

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
            className="treino-pedra-linha"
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
      <Indicadores dora={batida.indicadorDora} ura={batida.indicadorUra ?? undefined} />
      {yaku && <ListaYakuTreino linhas={yaku.map((nome) => [nome, null])} />}
    </div>
  )
}
