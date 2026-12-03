import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { TecladoSelecaoPedras } from '@/compartilhado/interface/TecladoSelecaoPedras'

/**
 * Marcar todas as esperas (ou as pedras úteis) no teclado e confirmar. Depois de responder, o teclado
 * mostra a correção (as certas, as que faltaram e as erradas). O Confirmar fica
 * preso embaixo, longe do teclado, onde depois aparece a correção.
 */
export function RespostaEsperas({
  resposta,
  certas,
  aoResponder,
}: {
  resposta: string[] | null
  certas: string[]
  aoResponder: (pedras: string[]) => void
}) {
  const { t } = useI18n()
  const [marcadas, setMarcadas] = useState<string[]>([])
  const alternar = (pedra: string) =>
    setMarcadas((atuais) => (atuais.includes(pedra) ? atuais.filter((outra) => outra !== pedra) : [...atuais, pedra]))

  return (
    <div className="treino-resposta-pedras">
      <TecladoSelecaoPedras
        marcadas={resposta ?? marcadas}
        aoAlternar={alternar}
        corretas={resposta ? certas : undefined}
      />
      {!resposta && (
        <button
          type="button"
          className="treino-botao-principal treino-confirmar"
          disabled={marcadas.length === 0}
          onClick={() => aoResponder(marcadas)}
        >
          {t('training.session.confirm')}
        </button>
      )}
    </div>
  )
}
