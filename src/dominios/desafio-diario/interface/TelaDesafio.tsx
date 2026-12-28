import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { BatidaTreino } from '@/dominios/centro-treinamento/interface/BatidaTreino'
import { CartaoFeedback } from '@/dominios/centro-treinamento/interface/CartaoFeedback'
import { RespostaDescarte } from '@/dominios/centro-treinamento/interface/RespostaDescarte'
import { RespostaEsperas } from '@/dominios/centro-treinamento/interface/RespostaEsperas'
import { RespostaPontos } from '@/dominios/centro-treinamento/interface/RespostaPontos'
import { RespostaShanten } from '@/dominios/centro-treinamento/interface/RespostaShanten'
import { RespostaYaku } from '@/dominios/centro-treinamento/interface/RespostaYaku'
import { MaoTreino } from '@/dominios/centro-treinamento/interface/MaoTreino'
import type {
  RespostaPontos as RespostaDosPontos,
  RespostaYaku as RespostaDosYaku,
} from '@/dominios/centro-treinamento/logica/tipos'
import { dataCurta, PONTOS, tempoCurto } from '../logica/desafio'
import { perguntaDoDesafio } from '../logica/pergunta'
import { ehBatida, type PerguntaDesafio } from '../logica/tipos'
import { CorrecaoPontuacao, XpDaCorrecao } from './CorrecaoDesafio'
import { TITULO_DO_RESULTADO, TOM_DO_RESULTADO } from './folhaDoResultado'
import { ResultadoDesafio } from './ResultadoDesafio'
import { useDesafioDia, type CorrecaoDada } from './useDesafioDia'
import '@/dominios/centro-treinamento/interface/treino.css'
import './desafio.css'

/**
 * O jeito de responder e a correção de cada desafio, com as telas do Treino:
 * a mesma mão, as mesmas respostas e a mesma folha da correção.
 */
function PerguntaDoDia({
  pergunta,
  correcao,
  rotuloSeguir,
  aoResponder,
  aoAvancar,
}: {
  pergunta: PerguntaDesafio
  correcao: CorrecaoDada | null
  rotuloSeguir: string
  aoResponder: ReturnType<typeof useDesafioDia>['responder']
  aoAvancar: () => void
}) {
  const { t } = useI18n()
  const resposta = correcao?.resposta ?? null

  if (pergunta.tipo === 'yaku') {
    return (
      <div className="treino-resposta-pontos">
        <BatidaTreino batida={pergunta.batida} />
        <RespostaYaku
          batida={pergunta.batida}
          pergunta={pergunta.yaku}
          resposta={resposta as RespostaDosYaku | null}
          aoResponder={aoResponder}
          rotuloSeguir={rotuloSeguir}
          aoSeguir={aoAvancar}
          folha={
            correcao
              ? {
                  titulo: t(TITULO_DO_RESULTADO[correcao.resultado]),
                  tom: TOM_DO_RESULTADO[correcao.resultado],
                  topo: <XpDaCorrecao correcao={correcao} />,
                }
              : undefined
          }
        />
      </div>
    )
  }

  if (pergunta.tipo === 'pontos') {
    return (
      <>
        <RespostaPontos
          pergunta={pergunta}
          resposta={resposta as RespostaDosPontos | null}
          aoResponder={aoResponder}
          semYaku
        />
        {correcao && (
          <CorrecaoPontuacao
            pergunta={pergunta}
            correcao={correcao}
            rotuloSeguir={rotuloSeguir}
            aoSeguir={aoAvancar}
          />
        )}
      </>
    )
  }

  return (
    <>
      {pergunta.tipo === 'descarte' && (
        <RespostaDescarte
          pergunta={pergunta}
          resposta={resposta as string | null}
          aoResponder={aoResponder}
        />
      )}
      {pergunta.tipo === 'shanten' && (
        <RespostaShanten
          resposta={resposta as number | null}
          certa={pergunta.resposta}
          aoResponder={aoResponder}
        />
      )}
      {(pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') && (
        <RespostaEsperas
          resposta={resposta as string[] | null}
          certas={pergunta.resposta}
          aoResponder={aoResponder}
        />
      )}
      {correcao && (
        <CartaoFeedback
          pergunta={pergunta}
          resposta={{
            resposta: correcao.resposta as string,
            certa: correcao.resultado === 'certa',
            nota: PONTOS[correcao.resultado],
            xp: correcao.xp,
            bonus: correcao.bonus,
          }}
          aoAvancar={aoAvancar}
          rotuloSeguir={rotuloSeguir}
          topo={<XpDaCorrecao correcao={correcao} />}
        />
      )}
    </>
  )
}

/**
 * Desafio do dia, aberto pelo Perfil: 10 desafios em dois blocos (Resolução e
 * Batida), com o relógio do dia inteiro, uma tentativa oficial e o resultado.
 */
export function TelaDesafio({ data, aoSair }: { data: string; aoSair: () => void }) {
  const { t, numero } = useI18n()
  const dia = useDesafioDia(data)
  const { carga, atual, correcao, registro, desafios, indice } = dia
  useVoltarPorDeslize(aoSair)

  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [indice, dia.emTreino])

  const titulo = (
    <TituloTela
      titulo={t('daily.titleDate', { date: dataCurta(data).slice(0, 5) })}
      aoVoltar={aoSair}
    />
  )

  if (carga.estado !== 'pronto') {
    return (
      <section className="ptd-inicio treino desafio">
        {titulo}
        {carga.estado === 'carregando' ? (
          <p role="status">{t('daily.loading')}</p>
        ) : (
          <div className="desafio-erro" role="alert">
            <p>{t('daily.error')}</p>
            <button type="button" className="treino-botao-principal" onClick={dia.tentarDeNovo}>
              {t('daily.retry')}
            </button>
          </div>
        )}
      </section>
    )
  }

  if (dia.verResultado || !atual) {
    return (
      <section className="ptd-inicio treino desafio">
        {titulo}
        <ResultadoDesafio
          data={data}
          desafios={desafios}
          registro={registro}
          emTreino={dia.emTreino}
          aoJogarDeNovo={dia.jogarDeNovo}
          aoSair={aoSair}
        />
      </section>
    )
  }

  const pergunta = perguntaDoDesafio(atual)
  const bloco = ehBatida(atual) ? 'batida' : 'resolucao'
  return (
    <section className={`ptd-inicio treino desafio ${pergunta.tipo === 'descarte' ? 'treino-descarte' : ''}`}>
      {titulo}
      <p className="desafio-status" role="status">
        <span>
          {t('daily.progress', { n: numero(indice + 1), total: numero(desafios.length) })}
          <span className="desafio-bloco"> · {t(`daily.blocks.${bloco}`)}</span>
        </span>
        <span
          className="desafio-relogio"
          role="timer"
          aria-label={t('daily.timer', { time: tempoCurto(dia.tempoMs) })}
        >
          <i className="fas fa-stopwatch" aria-hidden="true" />{' '}
          <span aria-hidden="true">{tempoCurto(dia.tempoMs)}</span>
        </span>
      </p>
      {dia.emTreino && <p className="desafio-aviso">{t('daily.practice')}</p>}
      {carga.reserva && <p className="desafio-aviso">{t('daily.soon')}</p>}
      <div className="treino-pergunta">
        <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
          {t(`daily.questions.${atual.tipo}.question`)}
        </h2>
        <p className="treino-dica">{t(`daily.questions.${atual.tipo}.hint`)}</p>
        {(pergunta.tipo === 'shanten' ||
          pergunta.tipo === 'esperas' ||
          pergunta.tipo === 'ukeire') && <MaoTreino mao={pergunta.mao} />}
      </div>
      <PerguntaDoDia
        key={`${dia.emTreino}-${indice}`}
        pergunta={pergunta}
        correcao={correcao}
        rotuloSeguir={t(registro.concluido ? 'daily.feedback.finish' : 'training.feedback.next')}
        aoResponder={dia.responder}
        aoAvancar={dia.avancar}
      />
    </section>
  )
}
