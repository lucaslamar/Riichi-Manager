import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { FileiraPedras } from '@/compartilhado/interface/TextoComPedras'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import ModalYakus from '@/dominios/calculadora-mao/interface/modais/yakus/ModalYakus'
import { MODOS_TREINO, type ModoTreino, type NivelModo } from '../logica/modos'
import type { ModoComPerguntas } from '../logica/sessao'
import { DIFICULDADES, type Dificuldade } from '../logica/tipos'
import { SessaoTreino } from './SessaoTreino'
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
 * Treino (spec centro-treinamento.md, Goal 1): a trilha de modos e a
 * dificuldade das perguntas. Tocar num modo pronto abre uma sessão de 10.
 */
export default function PaginaTreino({ aoVoltar }: { aoVoltar: () => void }) {
  const { t } = useI18n()
  const [dificuldade, setDificuldade] = useState<Dificuldade>(1)
  const [modoAberto, setModoAberto] = useState<ModoComPerguntas | null>(null)
  const [secaoGuia, setSecaoGuia] = useState<string | null>(null)
  // Deslizar volta um nível: da sessão para a trilha e da trilha para o hub do Aprender.
  useVoltarPorDeslize(modoAberto ? () => setModoAberto(null) : aoVoltar)

  if (modoAberto) {
    return (
      <SessaoTreino
        key={`${modoAberto}-${dificuldade}`}
        modo={modoAberto}
        dificuldade={dificuldade}
        aoSair={() => setModoAberto(null)}
      />
    )
  }

  return (
    <section className="ptd-inicio treino">
      <TituloTela titulo={t('training.title')} aoVoltar={aoVoltar} />

      <div className="treino-dificuldade" role="radiogroup" aria-labelledby="treino-dificuldade-rotulo">
        <span id="treino-dificuldade-rotulo">{t('training.difficulty.label')}</span>
        <div className="treino-segmentado">
          {DIFICULDADES.map((opcao) => (
            <button
              key={opcao}
              type="button"
              role="radio"
              aria-checked={dificuldade === opcao}
              className={dificuldade === opcao ? 'ativo' : ''}
              onClick={() => setDificuldade(opcao)}
            >
              {t(CHAVE_DIFICULDADE[opcao])}
            </button>
          ))}
        </div>
      </div>

      <h2 className="treino-subtitulo">{t('training.path')}</h2>
      <ol className="treino-modos">
        {MODOS_TREINO.map((modo, indice) => (
          <CartaoModo
            key={modo.id}
            modo={modo}
            numero={indice + 1}
            aoComecar={setModoAberto}
            aoVerGuia={setSecaoGuia}
          />
        ))}
      </ol>

      <div className="treino-modo em-breve">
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
      </div>

      {secaoGuia && <GuiaNaSecao secao={secaoGuia} aoFechar={() => setSecaoGuia(null)} />}
    </section>
  )
}
