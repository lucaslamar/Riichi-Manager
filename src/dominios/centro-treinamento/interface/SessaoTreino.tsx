import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { PERGUNTAS_POR_SESSAO, type ModoComPerguntas } from '../logica/sessao'
import type { Dificuldade } from '../logica/tipos'
import { CartaoFeedback } from './CartaoFeedback'
import { RespostaEsperas } from './RespostaEsperas'
import { RespostaShanten } from './RespostaShanten'
import { ResultadoSessao } from './ResultadoSessao'
import { useSessaoTreino } from './useSessaoTreino'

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

/** Tela de uma sessão: a pergunta, a mão, o jeito de responder e a correção. */
export function SessaoTreino({
  modo,
  dificuldade,
  aoSair,
}: {
  modo: ModoComPerguntas
  dificuldade: Dificuldade
  aoSair: () => void
}) {
  const { t } = useI18n()
  const sessao = useSessaoTreino(modo, dificuldade)
  const { pergunta, respondida, indice, terminou } = sessao
  useVoltarPorDeslize(aoSair)

  // A pergunta nova traz o enunciado para a tela, com o foco nele para o leitor de tela.
  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (terminou) return
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [indice, terminou])

  const titulo = t(`training.modes.${modo}.name`)
  const progresso = (
    <span
      className="treino-progresso"
      role="status"
      aria-label={t('training.session.progressLabel', {
        n: Math.min(indice + 1, PERGUNTAS_POR_SESSAO),
        total: PERGUNTAS_POR_SESSAO,
      })}
    >
      {Math.min(indice + 1, PERGUNTAS_POR_SESSAO)}/{PERGUNTAS_POR_SESSAO}
    </span>
  )

  if (terminou) {
    return (
      <section className="ptd-inicio treino">
        <TituloTela titulo={titulo} aoVoltar={aoSair} />
        <ResultadoSessao
          acertos={sessao.acertos}
          respostas={sessao.respostas}
          bonus={sessao.bonus}
          xpTotal={sessao.xpTotal}
          aoRecomecar={sessao.recomecar}
          aoVoltar={aoSair}
        />
      </section>
    )
  }

  return (
    <section className="ptd-inicio treino">
      <TituloTela titulo={titulo} aoVoltar={aoSair} acoes={progresso} />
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
          aoResponder={sessao.responder}
        />
      )}
      {pergunta.tipo === 'esperas' && (
        <RespostaEsperas
          key={indice}
          resposta={respondida ? (respondida.resposta as string[]) : null}
          certas={pergunta.resposta}
          aoResponder={sessao.responder}
        />
      )}
      {respondida && (
        <CartaoFeedback
          pergunta={pergunta}
          resposta={respondida}
          ultima={indice === PERGUNTAS_POR_SESSAO - 1}
          aoAvancar={sessao.avancar}
        />
      )}
    </section>
  )
}
