import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import type { ModoComPerguntas } from '../logica/sessao'
import { BotaoAjustesTreino } from './BotaoAjustesTreino'
import { CartaoFeedback } from './CartaoFeedback'
import { RespostaEsperas } from './RespostaEsperas'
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

/**
 * Tela de um modo do Treino, sem fim: a mão, o jeito de responder e a correção,
 * e depois outra mão. A engrenagem do cabeçalho abre a dificuldade e as pedras.
 */
export function SessaoTreino({ modo, aoSair }: { modo: ModoComPerguntas; aoSair: () => void }) {
  const { t } = useI18n()
  const treino = useTreino(modo)
  const { pergunta, respondida, numero } = treino
  useVoltarPorDeslize(aoSair)

  // A pergunta nova traz o enunciado para a tela, com o foco nele para o leitor de tela.
  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [numero])

  return (
    <section className="ptd-inicio treino">
      <TituloTela
        titulo={t(`training.modes.${modo}.name`)}
        aoVoltar={aoSair}
        acoes={<BotaoAjustesTreino ajustes={treino.ajustes} aoMudar={treino.mudarAjustes} />}
      />
      <p className="treino-placar" role="status">
        <span>{t('training.stats.correct', { correct: treino.acertos, answered: treino.respondidas })}</span>
        {treino.sequencia > 0 && (
          <span className="treino-sequencia">
            <i className="fas fa-fire" aria-hidden="true" /> {t('training.stats.streak', { n: treino.sequencia })}
          </span>
        )}
      </p>
      <div className="treino-pergunta">
        <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
          {t(`training.modes.${modo}.question`)}
        </h2>
        <p className="treino-dica">{t(`training.modes.${modo}.hint`)}</p>
        <MaoTreino mao={pergunta.mao} />
      </div>
      {pergunta.tipo === 'shanten' && (
        <RespostaShanten
          resposta={respondida ? (respondida.resposta as number) : null}
          certa={pergunta.resposta}
          aoResponder={treino.responder}
        />
      )}
      {pergunta.tipo === 'esperas' && (
        <RespostaEsperas
          key={numero}
          resposta={respondida ? (respondida.resposta as string[]) : null}
          certas={pergunta.resposta}
          aoResponder={treino.responder}
        />
      )}
      {respondida && <CartaoFeedback pergunta={pergunta} resposta={respondida} aoAvancar={treino.avancar} />}
    </section>
  )
}
