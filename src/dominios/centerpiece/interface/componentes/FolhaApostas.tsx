import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { apostasValidas, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import CamposApostas from './CamposApostas'

/** Ligar ou mudar a aposta de uma partida já finalizada. Os pontos dela não mudam. */
export default function FolhaApostas({
  inicial,
  aoSalvar,
  aoFechar,
}: {
  inicial: ConfigApostas
  aoSalvar: (apostas: ConfigApostas) => void
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const [apostas, setApostas] = useState(inicial)
  const podeSalvar = !apostas.ativa || apostasValidas(apostas)

  return (
    <Modal
      titulo={t('bets.title')}
      subtitulo={t('bets.scoresKept')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primario" disabled={!podeSalvar} onClick={() => aoSalvar(apostas)}>
            {t('bets.save')}
          </button>
        </div>
      }
    >
      <CamposApostas apostas={apostas} aoMudar={setApostas} />
    </Modal>
  )
}
