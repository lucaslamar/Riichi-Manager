import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import type { PerguntaDescarte } from '../logica/tipos'

/**
 * Melhor descarte e Descarte iishanten: a própria mão é o jeito de responder,
 * tocar numa pedra a descarta. Depois de responder, as melhores ficam verdes,
 * as aceitáveis amarelas e a escolhida errada vermelha.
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
  const pedras = parseMao(pergunta.mao)
  const respondida = resposta !== null

  const estado = (pedra: string) => {
    if (!respondida) return ''
    if (pergunta.resposta.includes(pedra)) return 'melhor'
    if (pergunta.aceitaveis.includes(pedra)) return 'aceitavel'
    return pedra === resposta ? 'errada' : 'apagada'
  }

  return (
    <div className="treino-mao treino-mao-descarte" role="group" aria-label={t('training.session.discardLabel')}>
      {pedras.map((pedra, indice) => (
        <button
          // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
          key={indice}
          type="button"
          className={`treino-pedra-descarte ${estado(pedra)}`}
          disabled={respondida}
          aria-pressed={respondida ? pedra === resposta : undefined}
          aria-label={t('training.session.discardTile', { tile: nomePedraAcessivel(pedra) })}
          onClick={() => aoResponder(pedra)}
        >
          <PedraYaku pedra={pedra} />
        </button>
      ))}
    </div>
  )
}
