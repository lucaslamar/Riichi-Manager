import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import type { ModoComPerguntas } from '../logica/sessao'
import type { RespostaPontos as RespostaDosPontos } from '../logica/tipos'
import { BotaoAjustesTreino } from './BotaoAjustesTreino'
import { CartaoFeedback } from './CartaoFeedback'
import { RespostaDescarte } from './RespostaDescarte'
import { RespostaEsperas } from './RespostaEsperas'
import { RespostaPontos } from './RespostaPontos'
import { RespostaShanten } from './RespostaShanten'
import { useTreino } from './useTreino'
import './treino.css'

/** A mão da pergunta em destaque: pedras grandes, 7 por linha no celular em pé e 13 no largo. */
function MaoTreino({ mao }: { mao: string }) {
  const pedras = parseMao(mao)
  return (
    <div className="treino-mao" role="img" aria-label={pedras.map(nomePedraAcessivel).join(', ')}>
      {pedras.map((pedra, indice) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
        <PedraYaku key={indice} pedra={pedra} />
      ))}
    </div>
  )
}

/** Um número do placar: ícone, valor grande e o rótulo embaixo. O leitor de tela lê a frase do placar. */
function ItemPlacar({ icone, valor, rotulo }: { icone: string; valor: string; rotulo: string }) {
  return (
    <span className="treino-placar-item" aria-hidden="true">
      <i className={`fas ${icone}`} />
      <strong>{valor}</strong>
      <span>{rotulo}</span>
    </span>
  )
}

/** O pai que rola a tela (o .conteudo-principal), para levar a resposta para cima do painel. */
function paiDeRolagem(elemento: HTMLElement): HTMLElement {
  for (let pai = elemento.parentElement; pai; pai = pai.parentElement) {
    const { overflowY } = getComputedStyle(pai)
    if ((overflowY === 'auto' || overflowY === 'scroll') && pai.scrollHeight > pai.clientHeight)
      return pai
  }
  return document.scrollingElement as HTMLElement
}

/**
 * Tela de um modo do Treino, sem fim: a mão, o jeito de responder e a correção,
 * e depois outra mão. Os ajustes do cabeçalho escolhem as pedras da mão.
 */
export function SessaoTreino({ modo, aoSair }: { modo: ModoComPerguntas; aoSair: () => void }) {
  const { t, idioma } = useI18n()
  const treino = useTreino(modo)
  const { pergunta, respondida, numero } = treino
  useVoltarPorDeslize(aoSair)

  // A pergunta nova traz o enunciado para a tela, com o foco nele para o leitor de tela.
  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [numero])

  // O painel da correção fica preso embaixo: a resposta (as opções ou o teclado) sobe
  // para logo acima dele, para ele não cobrir a certa e a marcada.
  const respostaRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!respondida) return
    const quadro = requestAnimationFrame(() => {
      const resposta = respostaRef.current
      const painel = document.querySelector<HTMLElement>('.treino-feedback')
      if (!resposta || !painel || getComputedStyle(painel).position !== 'fixed') return
      const sobra =
        resposta.getBoundingClientRect().bottom - (painel.getBoundingClientRect().top - 12)
      if (sobra > 0) paiDeRolagem(resposta).scrollBy({ top: sobra, behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(quadro)
  }, [respondida])

  return (
    <section className="ptd-inicio treino">
      <TituloTela
        titulo={t(`training.modes.${modo}.name`)}
        aoVoltar={aoSair}
        acoes={
          <BotaoAjustesTreino
            ajustes={treino.ajustes}
            aoMudar={treino.mudarAjustes}
          />
        }
      />
      {/* Placar em blocos, com o número grande (pedido do usuário em 05/12/2026). O leitor de tela ouve a frase inteira. */}
      <div className="treino-placar" role="status">
        <span className="sr-only">
          {modo === 'pontos'
            ? `${t('training.stats.hand', { n: numero })}, ${t('training.stats.points', { n: treino.pontos })}`
            : t('training.stats.correct', { correct: treino.acertos.toLocaleString(idioma), answered: treino.respondidas })}
          {treino.sequencia > 0 && `, ${t('training.stats.streak', { n: treino.sequencia })}`}
        </span>
        {modo === 'pontos' ? (
          <>
            <ItemPlacar icone="fa-hand" valor={numero.toLocaleString(idioma)} rotulo={t('training.stats.handLabel')} />
            <ItemPlacar icone="fa-star" valor={treino.pontos.toLocaleString(idioma)} rotulo={t('training.stats.pointsLabel')} />
            {treino.sequencia > 0 && (
              <ItemPlacar icone="fa-fire" valor={treino.sequencia.toLocaleString(idioma)} rotulo={t('training.stats.streakLabel')} />
            )}
          </>
        ) : (
          <>
            <ItemPlacar
              icone="fa-circle-check"
              valor={`${treino.acertos.toLocaleString(idioma)}/${treino.respondidas.toLocaleString(idioma)}`}
              rotulo={t('training.stats.correctLabel')}
            />
            <ItemPlacar icone="fa-fire" valor={treino.sequencia.toLocaleString(idioma)} rotulo={t('training.stats.streakLabel')} />
          </>
        )}
      </div>
      <div className="treino-pergunta">
        <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
          {t(`training.modes.${modo}.question`)}
        </h2>
        <p className="treino-dica">{t(`training.modes.${modo}.hint`)}</p>
        {(pergunta.tipo === 'shanten' || pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') && (
          <MaoTreino mao={pergunta.mao} />
        )}
      </div>
      <div ref={respostaRef}>
        {(pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten') && (
          <RespostaDescarte
            pergunta={pergunta}
            resposta={respondida ? (respondida.resposta as string) : null}
            aoResponder={treino.responder}
          />
        )}
        {pergunta.tipo === 'shanten' && (
          <RespostaShanten
            resposta={respondida ? (respondida.resposta as number) : null}
            certa={pergunta.resposta}
            aoResponder={treino.responder}
          />
        )}
        {(pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') && (
          <RespostaEsperas
            key={numero}
            resposta={respondida ? (respondida.resposta as string[]) : null}
            certas={pergunta.resposta}
            aoResponder={treino.responder}
          />
        )}
        {pergunta.tipo === 'pontos' && (
          <RespostaPontos
            key={numero}
            pergunta={pergunta}
            resposta={respondida ? (respondida.resposta as RespostaDosPontos) : null}
            aoResponder={treino.responder}
          />
        )}
      </div>
      {respondida && (
        <CartaoFeedback pergunta={pergunta} resposta={respondida} aoAvancar={treino.avancar} />
      )}
    </section>
  )
}
