import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import ModalYakus from '@/dominios/calculadora-mao/interface/modais/yakus/ModalYakus'
import type { ModoTreino } from '../logica/modos'
import './treino.css'

/** O Guia de bolso aberto no bloco do glossário do modo (ex.: Esperas, com Shanten e Ukeire). */
function GuiaNaSecao({ secao, aoFechar }: { secao: string; aoFechar: () => void }) {
  useEffect(() => {
    const espera = window.setTimeout(() => {
      document.querySelector(`.yaku-modal [data-secao="${secao}"]`)?.scrollIntoView({ block: 'start' })
    })
    return () => window.clearTimeout(espera)
  }, [secao])
  return <ModalYakus aoFechar={aoFechar} />
}

/**
 * "?" discreto no canto do cartão do modo, no Aprender: explica para que serve
 * treinar aquilo e, quando há, leva ao bloco do Guia de bolso.
 */
export function BotaoAjudaModo({ modo }: { modo: ModoTreino }) {
  const { t } = useI18n()
  const [aberta, setAberta] = useState(false)
  const [guiaAberto, setGuiaAberto] = useState(false)
  const nome = t(`training.modes.${modo.id}.name`)

  return (
    <>
      <button
        type="button"
        className="treino-ajuda"
        aria-label={t('training.help.button', { name: nome })}
        aria-haspopup="dialog"
        onClick={() => setAberta(true)}
      >
        <span aria-hidden="true">?</span>
      </button>
      {aberta && (
        <Modal
          titulo={nome}
          aoFechar={() => setAberta(false)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
          rodape={
            modo.secaoGuia && (
              <button
                type="button"
                className="treino-ver-guia"
                aria-label={t('training.seeGuideLabel', { name: nome })}
                onClick={() => {
                  setAberta(false)
                  setGuiaAberto(true)
                }}
              >
                <i className="fas fa-book" aria-hidden="true" /> {t('training.seeGuide')}
              </button>
            )
          }
        >
          <p className="treino-ajuda-texto">{t(`training.modes.${modo.id}.why`)}</p>
        </Modal>
      )}
      {guiaAberto && modo.secaoGuia && <GuiaNaSecao secao={modo.secaoGuia} aoFechar={() => setGuiaAberto(false)} />}
    </>
  )
}
