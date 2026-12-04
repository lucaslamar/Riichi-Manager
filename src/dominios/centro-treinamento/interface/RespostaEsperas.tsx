import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { TecladoSelecaoPedras } from '@/compartilhado/interface/TecladoSelecaoPedras'
import { BotaoAcao } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/Botoes'

const nada = () => undefined

/**
 * Marcar todas as esperas (ou as pedras úteis) no teclado e confirmar. Depois de responder, o teclado
 * mostra a correção (as certas, as que faltaram e as erradas). O Confirmar fica
 * preso embaixo, longe do teclado, onde depois aparece a correção. O teclado
 * fica num bloco como o da Calculadora, com Chi, Pon e Kan cinza e travados, só
 * para lembrar o teclado de lá (pedido do usuário em 03/12/2026).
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
      <div className="treino-bloco-teclado">
        <div className="menu-acoes-teclado-mobile treino-melds-travados" aria-hidden="true">
          <div className="opcoes-acoes-mao-mobile opcoes-acoes-mao-mobile--sem-mpsz">
            <BotaoAcao tipo="chii" rotulo={t('melds.chii')} ativo={false} desabilitado aoClicar={nada} />
            <BotaoAcao tipo="pon" rotulo={t('melds.pon')} ativo={false} desabilitado aoClicar={nada} />
            <BotaoAcao tipo="kanAberto" rotulo={t('melds.kanCompact')} ativo={false} desabilitado aoClicar={nada} />
            <BotaoAcao tipo="kanFechado" rotulo={t('melds.kanClosedCompact')} ativo={false} desabilitado aoClicar={nada} />
          </div>
        </div>
        <TecladoSelecaoPedras
          marcadas={resposta ?? marcadas}
          aoAlternar={alternar}
          corretas={resposta ? certas : undefined}
        />
      </div>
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
