import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import type { ModoComPerguntas } from '../logica/sessao'
import { TelaSimulador } from '../simulador/interface/TelaSimulador'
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
export function MaoTreino({ mao }: { mao: string }) {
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

/** O deslize volta pela tela do modo. Fica num componente para registrar de novo depois do Simulador. */
function VoltarPorDeslize({ aoVoltar }: { aoVoltar: () => void }) {
  useVoltarPorDeslize(aoVoltar)
  return null
}

/**
 * Tela de um modo do Treino, sem fim: a mão, o jeito de responder e a correção,
 * e depois outra mão. Os ajustes do cabeçalho escolhem as pedras da mão.
 */
export function SessaoTreino({ modo, aoSair }: { modo: ModoComPerguntas; aoSair: () => void }) {
  const { t, idioma } = useI18n()
  const treino = useTreino(modo)
  const { pergunta, respondida, numero } = treino
  // "Jogar esta mão" abre o Simulador por cima e, ao voltar, a pergunta continua onde estava.
  const [jogando, setJogando] = useState<string | null>(null)

  // A pergunta nova traz o enunciado para a tela, com o foco nele para o leitor de tela.
  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [numero])

  if (jogando) return <TelaSimulador maoInicial={jogando} aoSair={() => setJogando(null)} />

  return (
    <section className="ptd-inicio treino">
      <VoltarPorDeslize aoVoltar={aoSair} />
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
      <div>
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
        <CartaoFeedback pergunta={pergunta} resposta={respondida} aoAvancar={treino.avancar} aoJogarMao={setJogando} />
      )}
    </section>
  )
}
