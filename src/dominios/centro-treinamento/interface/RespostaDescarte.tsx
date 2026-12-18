import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import type { PerguntaDescarte } from '../logica/tipos'

/** As 13 pedras em ordem e a comprada por último, como na mesa. */
function maoComCompra(mao: string, compra: string): string[] {
  const pedras = parseMao(mao)
  const indice = pedras.lastIndexOf(compra)
  if (indice < 0) return pedras
  return [...pedras.slice(0, indice), ...pedras.slice(indice + 1), compra]
}

/**
 * Melhor descarte e Descarte iishanten: a própria mão é o jeito de responder,
 * tocar numa pedra a descarta. A comprada fica à parte, depois das 13. Depois
 * de responder, as melhores ficam verdes, as aceitáveis amarelas e a escolhida
 * errada vermelha.
 */
export function RespostaDescarte({
  pergunta,
  resposta,
  aoResponder,
}: {
  pergunta: PerguntaDescarte
  resposta: string | null
  aoResponder: (pedra: string) => void
}) {
  const { t } = useI18n()
  const pedras = maoComCompra(pergunta.mao, pergunta.compra)
  const respondida = resposta !== null

  const estado = (pedra: string) => {
    if (!respondida) return ''
    if (pergunta.resposta.includes(pedra)) return 'melhor'
    if (pergunta.aceitaveis.includes(pedra)) return 'aceitavel'
    return pedra === resposta ? 'errada' : 'apagada'
  }

  return (
    <div className="treino-mao treino-mao-descarte" role="group" aria-label={t('training.session.discardLabel')}>
      {pedras.map((pedra, indice) => {
        const comprada = indice === 13
        return (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
            key={indice}
            type="button"
            className={`treino-pedra-descarte ${comprada ? 'treino-compra' : ''} ${estado(pedra)}`}
            disabled={respondida}
            aria-pressed={respondida ? pedra === resposta : undefined}
            aria-label={t(comprada ? 'training.session.discardDrawnTile' : 'training.session.discardTile', {
              tile: nomePedraAcessivel(pedra),
            })}
            onClick={() => aoResponder(pedra)}
          >
            <PedraYaku pedra={pedra} />
          </button>
        )
      })}
    </div>
  )
}
