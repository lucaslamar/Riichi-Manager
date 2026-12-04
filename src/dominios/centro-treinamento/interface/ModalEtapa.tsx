import { useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'

export type TomEtapa = 'certa' | 'aceitavel' | 'errada'

const ICONE: Record<TomEtapa, string> = {
  certa: 'fa-circle-check',
  aceitavel: 'fa-circle-half-stroke',
  errada: 'fa-circle-xmark',
}

/**
 * Resultado de uma etapa do Calcular pontos numa folha, com o botão de seguir
 * no rodapé dela (pedido do usuário em 03/12/2026: nada de botão preso por cima
 * da mão). Fechar a folha deixa a tela à vista e o mesmo botão no fim dela.
 */
export function ModalEtapa({
  titulo,
  tom,
  rotuloSeguir,
  aoSeguir,
  children,
}: {
  titulo: string
  tom: TomEtapa
  rotuloSeguir: string
  aoSeguir: () => void
  children: ReactNode
}) {
  const { t } = useI18n()
  const [estado, setEstado] = useState<'aberta' | 'fechada' | 'seguiu'>('aberta')
  const seguir = (
    <button
      type="button"
      className="treino-botao-principal"
      onClick={() => {
        setEstado('seguiu')
        aoSeguir()
      }}
    >
      {rotuloSeguir}
    </button>
  )

  if (estado === 'seguiu') return null
  if (estado === 'fechada') return <div className="treino-seguir">{seguir}</div>
  return (
    <Modal
      titulo={
        <span className={`treino-modal-etapa__titulo ${tom}`}>
          <i className={`fas ${ICONE[tom]}`} aria-hidden="true" /> {titulo}
        </span>
      }
      aoFechar={() => setEstado('fechada')}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="treino-modal-etapa"
      rodape={seguir}
    >
      {children}
    </Modal>
  )
}
