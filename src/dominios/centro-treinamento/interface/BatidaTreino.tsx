import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import '@/dominios/calculadora-mao/interface/modais/resultado/modal-resultado.css'
import { ehOya } from '../logica/batida'
import type { Batida } from '../logica/tipos'

const VENTOS = ['east', 'south', 'west', 'north']

/** Pilhas do muro morto, como na Calculadora: os indicadores abertos e o resto virado. */
const PILHAS_DO_MURO = 5

/**
 * Só o indicador de dora fica sozinho. Com o de Ura-dora, os dois vão abertos
 * numa fileira só do muro, o de dora e depois o de Ura, e o resto virado
 * (pedidos do usuário em 03/12/2026).
 */
function Indicadores({ dora, ura }: { dora: string; ura?: string }) {
  const { t } = useI18n()
  const abertos: [string, string][] = [[t('calculator.doraIndicators'), dora]]
  if (ura) abertos.push([t('calculator.uraDoraIndicators'), ura])
  const virados = ura ? PILHAS_DO_MURO - abertos.length : 0
  return (
    <div className="indicadores-resultado treino-indicadores">
      <div className="linha-indicadores-resultado">
        <strong>{abertos[0][0]}</strong>
        <span className="tiles-indicadores-resultado">
          {abertos.map(([rotulo, pedra]) => (
            <span key={rotulo} className="chip-pedra mini" role="img" aria-label={`${rotulo}: ${nomePedraAcessivel(pedra)}`}>
              <PedraSvg pedra={pedra} />
            </span>
          ))}
          {Array.from({ length: virados }, (_, indice) => (
            <span key={indice} className="chip-pedra mini indicador-fechado" aria-hidden="true">
              <PedraSvg virada />
            </span>
          ))}
        </span>
      </div>
    </div>
  )
}

/** As condições da mão em etiquetas, com cor só nas de situação (Riichi e Tsumo). */
function ContextoBatida({ batida }: { batida: Batida }) {
  const { t } = useI18n()
  const vento = (pedra: string) => t(`winds.${VENTOS[Number(pedra[0]) - 1]}`)
  return (
    <ul className="treino-contexto">
      {batida.riichi && <li className="situacao">{t('calculator.riichi')}</li>}
      <li className={batida.vitoria === 'tsumo' ? 'situacao' : undefined}>{t(`calculator.${batida.vitoria}`)}</li>
      <li>{t('training.hand.winds', { round: vento(batida.ventoRodada), seat: vento(batida.ventoAssento) })}</li>
      <li>{t(ehOya(batida) ? 'training.hand.dealer' : 'training.hand.nonDealer')}</li>
      {batida.honba > 0 && <li>{t('training.hand.honba', { n: batida.honba })}</li>}
      {(batida.varetas ?? 0) > 0 && <li>{t('training.hand.sticks', { n: batida.varetas ?? 0 })}</li>}
    </ul>
  )
}

/** A mão sem a pedra da batida, que vai no fim, e o nome dela para o leitor de tela. */
function separarBatida(batida: Batida) {
  const pedras = parseMao(batida.mao)
  const vencedora = pedras.lastIndexOf(batida.pedraVencedora)
  return pedras.filter((_, indice) => indice !== vencedora)
}

function rotuloDaMao(traduzir: ReturnType<typeof useI18n>['t'], batida: Batida, mao: string[]) {
  return traduzir('training.hand.label', {
    tiles: mao.map(nomePedraAcessivel).join(', '),
    win: traduzir(`calculator.${batida.vitoria}`),
    tile: nomePedraAcessivel(batida.pedraVencedora),
  })
}

/**
 * A mão na folha de marcar Yaku, para continuar à vista (pedido do usuário em
 * 05/12/2026): as condições e as 14 pedras menores, 7 por linha, com a da
 * batida no fim, em rosa.
 */
export function MaoCompactaBatida({ batida }: { batida: Batida }) {
  const { t } = useI18n()
  const mao = separarBatida(batida)
  return (
    <div className="treino-mao-compacta">
      <ContextoBatida batida={batida} />
      <div className="treino-mao-compacta-pedras" role="img" aria-label={rotuloDaMao(t, batida, mao)}>
        {[...mao, batida.pedraVencedora].map((pedra, indice) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
            key={indice}
            className={`treino-pedra-linha${indice === mao.length ? ' treino-pedra-batida' : ''}`}
          >
            <PedraYaku pedra={pedra} />
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Mão pronta do Yaku e dos Pontos: as condições em etiquetas (cor só nas de
 * situação: Riichi e Tsumo), as pedras grandes como nos outros modos (7 por
 * linha em pé), a pedra da batida no fim com borda rosa e "Tsumo" ou "Ron", os
 * indicadores no jeito da Calculadora. A mão e os indicadores ficam num bloco
 * só, emendados (pedido do usuário em 03/12/2026).
 */
export function BatidaTreino({
  batida,
}: {
  batida: Batida
}) {
  const { t } = useI18n()
  const mao = separarBatida(batida)
  const vitoria = t(`calculator.${batida.vitoria}`)

  return (
    <div className="treino-batida modal-resultado">
      <ContextoBatida batida={batida} />
      <div className="treino-bloco-mao">
        <div className="treino-mao-linha" role="img" aria-label={rotuloDaMao(t, batida, mao)}>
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
      </div>
    </div>
  )
}
