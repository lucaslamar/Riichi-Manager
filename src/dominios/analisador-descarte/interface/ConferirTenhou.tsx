import { useState } from 'react'
import '@/dominios/calculadora-mao/interface/modais/ajuda-secoes/ajuda-secoes.css'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import type { Pedra } from '../logica/tipos'
import { maoEmMpsz } from './rotulos'

/**
 * Seção Tenhou da folha: abre a mesma mão no calculador de eficiência do tenhou
 * (牌理), numa aba nova, depois de avisar que vai sair do app. Só a mão fechada
 * vai no link: o tenhou não aceita chamadas nem kan fechado, então com qualquer
 * meld o botão fica desligado (o "?" explica).
 */
export function ConferirTenhou({ pedras, temMeld }: { pedras: Pedra[]; temMeld: boolean }) {
  const { t } = useI18n()
  const [avisando, setAvisando] = useState(false)
  const [ajuda, setAjuda] = useState(false)
  if (pedras.length === 0) return null
  const mpsz = maoEmMpsz(pedras)
  const endereco = `https://tenhou.net/2/?q=${mpsz}`

  return (
    <>
      <h4 className="analise-subtitulo analise-subtitulo-ajuda">
        Tenhou
        <button
          type="button"
          className="botao-ajuda-secao"
          aria-haspopup="dialog"
          aria-label={t('discardAnalyzer.tenhouHelpTitle')}
          onClick={() => setAjuda(true)}
        >
          <span className="botao-ajuda-secao-circulo" aria-hidden="true">
            ?
          </span>
        </button>
      </h4>
      <p className="analise-motivo piada-tenhou">
        <i className="fas fa-lightbulb" aria-hidden="true" /> {t('discardAnalyzer.tenhouJoke')}
      </p>
      <button
        type="button"
        className="btn-conferir-tenhou"
        disabled={temMeld}
        onClick={() => setAvisando(true)}
      >
        {t('discardAnalyzer.checkTenhou')}{' '}
        <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
      </button>
      {temMeld && <p className="analise-motivo">{t('discardAnalyzer.tenhouNoMeld')}</p>}
      {ajuda && (
        <Modal
          titulo={t('discardAnalyzer.tenhouHelpTitle')}
          aoFechar={() => setAjuda(false)}
          rotuloFechar={t('discardAnalyzer.close')}
          tamanho="pequena"
        >
          <ul className="ajuda-descartes">
            <li>{t('discardAnalyzer.tenhouHelpWhat')}</li>
            <li>{t('discardAnalyzer.tenhouNoMeld')}</li>
            <li>{t('discardAnalyzer.tenhouHelpDiff')}</li>
          </ul>
        </Modal>
      )}
      {avisando && (
        <Modal
          titulo={t('discardAnalyzer.checkTenhouTitle')}
          aoFechar={() => setAvisando(false)}
          rotuloFechar={t('discardAnalyzer.close')}
          tamanho="pequena"
          rodape={
            <div className="acoes-conferir-tenhou">
              <button type="button" className="btn-contorno" onClick={() => setAvisando(false)}>
                {t('discardAnalyzer.cancel')}
              </button>
              <a
                className="btn-primario"
                href={endereco}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAvisando(false)}
              >
                {t('discardAnalyzer.checkTenhouGo')}
              </a>
            </div>
          }
        >
          <p className="aviso-conferir-tenhou">
            {t('discardAnalyzer.checkTenhouText', { mao: mpsz })}
          </p>
        </Modal>
      )}
    </>
  )
}
