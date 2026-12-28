import { useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import CartaoRiichiBook from '@/compartilhado/interface/componentes/riichi-book/CartaoRiichiBook'
import { movimentoReduzido } from '@/compartilhado/preferencias/movimentoReduzido'
import { secoesGlossario, type SecaoGlossario } from '../../../logica/glossario'
import BlocoGlossario from '../glossario/BlocoGlossario'
import VoltarAoSumario from '../VoltarAoSumario'
import './aba-glossario.css'

/** Respiro entre a fileira de abas (presa no topo) e o título do assunto. */
const RESPIRO_ROLAGEM = 8
/** Depois de "Regras e entidades": a indicação do Riichi Book (nome próprio, igual em todo idioma). */
const SECAO_LIVRO = 'riichi-book'
const TITULO_LIVRO = 'Riichi Book BR'

/**
 * Glossário por assunto (pedras, formação da mão, chamadas, vitória, dora,
 * pontuação, mesa…), um bloco por assunto. Os textos vêm de
 * `logica/glossario.ts`, a mesma fonte da tela de termo.
 *
 * No topo, o sumário: um link por assunto que rola até o bloco. A busca é do
 * Guia de bolso inteiro (ModalYakus).
 */
export default function AbaGlossario({
  secoes: secoesDoModo,
}: {
  /** Glossário de outro modo de jogo (ex.: MCR) no mesmo formato. */
  secoes?: SecaoGlossario[]
} = {}) {
  const { t, idioma } = useI18n()
  const secoes = secoesDoModo ?? secoesGlossario(idioma)
  // O livro é de estratégia do Riichi: fica fora do glossário de outros modos.
  const comLivro = !secoesDoModo
  const raizRef = useRef<HTMLDivElement>(null)

  const irPara = (secao: string) => {
    const raiz = raizRef.current
    const corpo = raiz?.closest('.modal-corpo')
    const bloco = raiz?.querySelector(`[data-secao="${secao}"]`)
    if (!corpo || !bloco) return
    const abas = corpo.querySelector('.abas-modal__topo')?.getBoundingClientRect().height ?? 0
    const reduzir = movimentoReduzido()
    corpo.scrollTo({
      top:
        corpo.scrollTop +
        bloco.getBoundingClientRect().top -
        corpo.getBoundingClientRect().top -
        abas -
        RESPIRO_ROLAGEM,
      behavior: reduzir ? 'auto' : 'smooth',
    })
  }

  // O foco vai junto: o teclado e o leitor de tela continuam do primeiro assunto.
  const voltarAoSumario = () => {
    raizRef.current?.closest('.modal-corpo')?.scrollTo({ top: 0 })
    raizRef.current?.querySelector<HTMLElement>('.aba-glossario__sumario button')?.focus({ preventScroll: true })
  }

  return (
    <div ref={raizRef} className="aba-glossario">
      <nav className="aba-glossario__sumario" aria-label={t('pocketGuide.glossaryTopics')}>
        <span className="aba-glossario__sumario-rotulo" aria-hidden="true">
          {t('pocketGuide.summary')}
        </span>
        {secoes.map((secao) => (
          <button key={secao.id} type="button" onClick={() => irPara(secao.id)}>
            {secao.titulo}
          </button>
        ))}
        {comLivro && (
          <button type="button" onClick={() => irPara(SECAO_LIVRO)}>
            {TITULO_LIVRO}
          </button>
        )}
      </nav>
      {secoes.map((secao) => (
        <div key={secao.id}>
          <BlocoGlossario secao={secao} />
          <VoltarAoSumario aoVoltar={voltarAoSumario} />
        </div>
      ))}
      {comLivro && (
        <section className="glossario-bloco glossario-bloco--cartao" data-secao={SECAO_LIVRO}>
          <h3 className="glossario-bloco__titulo">{TITULO_LIVRO}</h3>
          <div className="aba-glossario__livro">
            <CartaoRiichiBook />
          </div>
          <VoltarAoSumario aoVoltar={voltarAoSumario} />
        </section>
      )}
    </div>
  )
}
