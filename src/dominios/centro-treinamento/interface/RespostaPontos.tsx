import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { PerguntaPontos } from '../logica/tipos'
import { textoDoHanFu, textoDoPagamento } from './textosPontos'

/** 4 valores para escolher. Depois de responder, cada um mostra o han e o fu, e a certa fica verde. */
export function RespostaPontos({
  pergunta,
  resposta,
  aoResponder,
}: {
  pergunta: PerguntaPontos
  resposta: number | null
  aoResponder: (opcao: number) => void
}) {
  const { t, idioma } = useI18n()
  const respondida = resposta !== null

  const estado = (opcao: number) => {
    if (!respondida) return ''
    if (opcao === pergunta.resposta) return 'certa'
    return opcao === resposta ? 'errada' : ''
  }

  return (
    <div className="treino-opcoes" role="group" aria-label={t('training.session.options')}>
      {pergunta.opcoes.map((opcao, indice) => (
        <button
          // biome-ignore lint/suspicious/noArrayIndexKey: as opções não mudam durante a pergunta
          key={indice}
          type="button"
          className={`treino-opcao treino-opcao-pontos ${estado(indice)}`}
          disabled={respondida}
          aria-pressed={respondida ? indice === resposta : undefined}
          onClick={() => aoResponder(indice)}
        >
          <span>{textoDoPagamento(t, idioma, opcao.pagamento)}</span>
          {respondida && <small>{textoDoHanFu(t, opcao)}</small>}
        </button>
      ))}
    </div>
  )
}
