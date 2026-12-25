import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import type { ModoComPerguntas } from '../logica/sessao'
import { TelaSimulador } from '../simulador/interface/TelaSimulador'
import type { RespostaPontos as RespostaDosPontos } from '../logica/tipos'
import { BotaoAjustesTreino } from './BotaoAjustesTreino'
import { CartaoFeedback } from './CartaoFeedback'
import { MaoTreino } from './MaoTreino'
import { RespostaDescarte } from './RespostaDescarte'
import { RespostaEsperas } from './RespostaEsperas'
import { RespostaPontos } from './RespostaPontos'
import { RespostaShanten } from './RespostaShanten'
import { useTreino } from './useTreino'
import './treino.css'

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

  const placar =
    modo === 'pontos'
      ? [t('training.stats.hand', { n: numero }), t('training.stats.points', { n: treino.pontos.toLocaleString(idioma) })]
      : [
          t('training.stats.correct', {
            correct: treino.acertos.toLocaleString(idioma),
            answered: treino.respondidas.toLocaleString(idioma),
          }),
        ]

  // "0 de 0 certas" não diz nada: a linha aparece na primeira resposta, sem a tela pular.
  const semResposta = modo !== 'pontos' && treino.respondidas === 0

  if (jogando) return <TelaSimulador maoInicial={jogando} aoSair={() => setJogando(null)} />

  return (
    <section className={`ptd-inicio treino ${pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten' ? 'treino-descarte' : ''}`}>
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
      {/* Placar numa linha discreta (pedido do usuário em 17/12/2026). O leitor de tela ouve a frase inteira. */}
      <p className={`treino-placar${semResposta ? ' treino-placar--vazio' : ''}`} role="status">
        <span className="sr-only">
          {placar.join(', ')}
          {treino.sequencia > 0 && `, ${t('training.stats.streak', { n: treino.sequencia })}`}
        </span>
        <span aria-hidden="true">
          {placar.map((parte, indice) => (
            <span key={parte}>
              {indice > 0 && <span className="treino-placar-separador">·</span>}
              {parte}
            </span>
          ))}
          {treino.sequencia > 0 && (
            <>
              <span className="treino-placar-separador">·</span>
              <span className="treino-sequencia">
                <i className="fas fa-fire" /> {treino.sequencia.toLocaleString(idioma)}
              </span>
            </>
          )}
        </span>
      </p>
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
