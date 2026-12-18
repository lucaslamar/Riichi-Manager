import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'

/** Opções da spec: 0 (tenpai) a 4. */
const OPCOES = [0, 1, 2, 3, 4]

/** Botões de 0 a 4 (o Simulador passa até 5+). Depois de responder, a certa fica verde e a errada vermelha. */
export function RespostaShanten({
  resposta,
  certa,
  aoResponder,
  opcoes = OPCOES,
  rotulo,
  rotuloAcessivel,
}: {
  resposta: number | null
  certa: number
  aoResponder: (shanten: number) => void
  opcoes?: readonly number[]
  rotulo?: (shanten: number) => string
  /** Nome lido pelo leitor de tela quando o rótulo visível é curto ("1" → "1-shanten"). */
  rotuloAcessivel?: (shanten: number) => string
}) {
  const { t } = useI18n()
  const respondida = resposta !== null

  const estado = (opcao: number) => {
    if (!respondida) return ''
    if (opcao === certa) return 'certa'
    return opcao === resposta ? 'errada' : ''
  }

  return (
    <div className="treino-opcoes" role="group" aria-label={t('training.session.options')}>
      {opcoes.map((opcao) => (
        <button
          key={opcao}
          type="button"
          className={`treino-opcao ${estado(opcao)}`}
          disabled={respondida}
          aria-pressed={respondida ? opcao === resposta : undefined}
          aria-label={rotuloAcessivel?.(opcao)}
          onClick={() => aoResponder(opcao)}
        >
          {rotulo ? rotulo(opcao) : rotuloShanten(t, opcao)}
        </button>
      ))}
    </div>
  )
}
