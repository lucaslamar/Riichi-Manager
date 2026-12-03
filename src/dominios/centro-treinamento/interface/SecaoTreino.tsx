import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { FileiraPedras } from '@/compartilhado/interface/TextoComPedras'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import ModalYakus from '@/dominios/calculadora-mao/interface/modais/yakus/ModalYakus'
import { MODOS_TREINO, type ModoTreino, type NivelModo } from '../logica/modos'
import type { ModoComPerguntas } from '../logica/sessao'
import { DIFICULDADES, type Dificuldade } from '../logica/tipos'
import './treino.css'

const CHAVE_NIVEL: Record<NivelModo, string> = {
  iniciante: 'training.levels.beginner',
  intermediario: 'training.levels.intermediate',
  avancado: 'training.levels.advanced',
}

const CHAVE_DIFICULDADE: Record<Dificuldade, string> = {
  1: 'training.difficulty.easy',
  2: 'training.difficulty.medium',
  3: 'training.difficulty.hard',
}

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

/** Botão do nível das perguntas: mostra o atual e abre a escolha numa folha pequena. */
function BotaoNivel({ dificuldade, aoMudar }: { dificuldade: Dificuldade; aoMudar: (nivel: Dificuldade) => void }) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState(false)
  const atual = t(CHAVE_DIFICULDADE[dificuldade])

  return (
    <>
      <button
        type="button"
        className="treino-botao-nivel"
        aria-label={t('training.difficulty.button', { level: atual })}
        onClick={() => setAberto(true)}
      >
        <i className="fas fa-sliders" aria-hidden="true" /> {atual}
      </button>
      {aberto && (
        <Modal titulo={t('training.difficulty.label')} aoFechar={() => setAberto(false)} rotuloFechar={t('actions.close')} tamanho="pequena">
          <p className="treino-nivel-ajuda">{t('training.difficulty.help')}</p>
          <div className="treino-niveis" role="radiogroup" aria-label={t('training.difficulty.label')}>
            {DIFICULDADES.map((opcao) => (
              <button
                key={opcao}
                type="button"
                role="radio"
                aria-checked={dificuldade === opcao}
                className={`treino-nivel ${dificuldade === opcao ? 'ativo' : ''}`}
                onClick={() => {
                  aoMudar(opcao)
                  setAberto(false)
                }}
              >
                <span>{t(CHAVE_DIFICULDADE[opcao])}</span>
                {dificuldade === opcao && <i className="fas fa-check" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}

function CartaoModo({
  modo,
  numero,
  aoComecar,
  aoVerGuia,
}: {
  modo: ModoTreino
  numero: number
  aoComecar: (modo: ModoComPerguntas) => void
  aoVerGuia: (secao: string) => void
}) {
  const { t } = useI18n()
  const { disponivel, secaoGuia } = modo
  const nome = t(`training.modes.${modo.id}.name`)

  return (
    <li className={`treino-modo ${disponivel ? '' : 'em-breve'}`}>
      <button
        type="button"
        className="treino-modo-abrir"
        disabled={!disponivel}
        onClick={() => disponivel && aoComecar(disponivel)}
      >
        <span className="treino-modo-numero" aria-hidden="true">
          {numero}
        </span>
        <i className={`fas ${modo.icone} treino-modo-icone`} aria-hidden="true" />
        <span className="treino-modo-texto">
          <strong>{nome}</strong>
          <span>{t(`training.modes.${modo.id}.help`)}</span>
          <span className="treino-modo-chips">
            <span className="treino-chip">{t(CHAVE_NIVEL[modo.nivel])}</span>
            <span className="treino-chip">
              {disponivel ? t('training.minutes', { n: modo.minutos }) : t('learnHub.soon')}
            </span>
          </span>
        </span>
        {disponivel && <i className="fas fa-chevron-right treino-modo-seta" aria-hidden="true" />}
      </button>
      <div className="treino-modo-rodape">
        <FileiraPedras mao={modo.exemplo} />
        {secaoGuia && (
          <button
            type="button"
            className="treino-ver-guia"
            aria-label={t('training.seeGuideLabel', { name: nome })}
            onClick={() => aoVerGuia(secaoGuia)}
          >
            <i className="fas fa-book" aria-hidden="true" /> {t('training.seeGuide')}
          </button>
        )}
      </div>
    </li>
  )
}

/**
 * Treino dentro do Aprender (spec centro-treinamento.md, Goal 1): título com o
 * botão do nível e a trilha de modos. Tocar num modo pronto abre uma sessão de 10.
 */
export function SecaoTreino({
  dificuldade,
  aoMudarDificuldade,
  aoComecar,
}: {
  dificuldade: Dificuldade
  aoMudarDificuldade: (nivel: Dificuldade) => void
  aoComecar: (modo: ModoComPerguntas) => void
}) {
  const { t } = useI18n()
  const [secaoGuia, setSecaoGuia] = useState<string | null>(null)

  return (
    <section className="treino-secao" aria-labelledby="treino-secao-titulo">
      <header className="treino-secao-topo">
        <h2 id="treino-secao-titulo">{t('training.title')}</h2>
        <BotaoNivel dificuldade={dificuldade} aoMudar={aoMudarDificuldade} />
      </header>
      <ol className="treino-modos" aria-label={t('training.path')}>
        {MODOS_TREINO.map((modo, indice) => (
          <CartaoModo key={modo.id} modo={modo} numero={indice + 1} aoComecar={aoComecar} aoVerGuia={setSecaoGuia} />
        ))}
        <li className="treino-modo em-breve">
          <button type="button" className="treino-modo-abrir treino-amigo" disabled>
            <i className="fas fa-handshake treino-modo-icone" aria-hidden="true" />
            <span className="treino-modo-texto">
              <strong>{t('training.friend')}</strong>
              <span>{t('training.friendHelp')}</span>
              <span className="treino-modo-chips">
                <span className="treino-chip">{t('learnHub.soon')}</span>
              </span>
            </span>
          </button>
        </li>
      </ol>
      {secaoGuia && <GuiaNaSecao secao={secaoGuia} aoFechar={() => setSecaoGuia(null)} />}
    </section>
  )
}
