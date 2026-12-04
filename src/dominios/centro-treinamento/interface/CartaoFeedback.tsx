import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { corrigirHanFu, dorasDaBatida, NOME_DA_DORA, PONTOS_DA_PONTUACAO, PONTOS_POR_MAO } from '../logica/batida'
import { formaDaEspera, pedrasUteis, SEQUENCIA_DO_BONUS } from '../logica/sessao'
import type { PerguntaDescarte, PerguntaPontos, PerguntaTreino, PerguntaYaku, RespostaPontos } from '../logica/tipos'
import { ListaYakuTreino } from './ListaYakuTreino'
import { ModalAnalisarMao } from './ModalAnalisarMao'
import { textoDoHanFu, textoDoPagamento } from './textosPontos'
import type { RespostaDada } from './useTreino'

/** Descartes mostrados na correção: os 4 melhores e, se ficou de fora, o escolhido. */
const DESCARTES_NA_CORRECAO = 4

function CorrecaoDescarte({ pergunta, escolhida }: { pergunta: PerguntaDescarte; escolhida: string }) {
  const { t } = useI18n()
  const linhas = pergunta.opcoes.slice(0, DESCARTES_NA_CORRECAO)
  const fora = pergunta.opcoes.find(({ pedra }) => pedra === escolhida && !linhas.some((linha) => linha.pedra === pedra))
  const rotulo = (pedra: string) => {
    if (pergunta.resposta.includes(pedra)) return t('training.feedback.best')
    if (pergunta.aceitaveis.includes(pedra)) return t('training.feedback.acceptable')
    return null
  }
  return (
    <ul className="treino-descartes">
      {[...linhas, ...(fora ? [fora] : [])].map(({ pedra, shanten, total }) => (
        <li key={pedra} className={pedra === escolhida ? 'escolhida' : undefined}>
          <PedraYaku pedra={pedra} />
          <span>
            {rotuloShanten(t, shanten)} · {t('training.feedback.usefulCount', { n: total })}
          </span>
          {rotulo(pedra) && <strong>{rotulo(pedra)}</strong>}
          {pedra === escolhida && <span className="sr-only">{t('training.feedback.yourChoice')}</span>}
        </li>
      ))}
    </ul>
  )
}

/** Yaku e Pontos: cada Yaku com o han, as doras contadas, o han e o fu da mão (e o que paga, nos Pontos). */
function CorrecaoBatida({ pergunta }: { pergunta: PerguntaYaku | PerguntaPontos }) {
  const { t, idioma } = useI18n()
  const doras = dorasDaBatida(pergunta.batida)
  const linhas: [string, number][] = [
    ...pergunta.yakuComHan,
    ...(Object.keys(NOME_DA_DORA) as (keyof typeof NOME_DA_DORA)[])
      .filter((dora) => doras[dora] > 0)
      .map((dora): [string, number] => [NOME_DA_DORA[dora], doras[dora]]),
  ]
  const valor =
    pergunta.tipo === 'pontos'
      ? pergunta.opcoes[pergunta.resposta]
      : { han: pergunta.han, fu: pergunta.fu, limite: null, pagamento: null }
  return (
    <div className="modal-resultado treino-correcao-batida">
      <ListaYakuTreino linhas={linhas} />
      <p className="treino-feedback-rotulo">
        {textoDoHanFu(t, valor)}
        {valor.pagamento && ` · ${textoDoPagamento(t, idioma, valor.pagamento)}`}
      </p>
    </div>
  )
}

/** Pontos: o han e o fu certos com o pagamento, e os pontos de cada etapa. */
function CorrecaoPontos({ pergunta, resposta }: { pergunta: PerguntaPontos; resposta: RespostaPontos }) {
  const { t, idioma } = useI18n()
  const certa = pergunta.opcoes[pergunta.resposta]
  const hanFu = corrigirHanFu(pergunta, resposta.han, resposta.fu).pontos
  const pontuacao = resposta.opcao === pergunta.resposta ? PONTOS_DA_PONTUACAO : 0
  return (
    <>
      <p className="treino-resumo-pontos">
        {textoDoHanFu(t, certa)} = {textoDoPagamento(t, idioma, certa.pagamento)}
      </p>
      <p className="treino-feedback-legenda">{t('training.points.breakdown', { hanFu, score: pontuacao })}</p>
    </>
  )
}

/**
 * Correção depois de cada resposta: certo ou errado, o XP, a resposta certa e as
 * pedras úteis da mão com quantas restam (as esperas, quando está em tenpai). Nas
 * Esperas, a forma da espera, e a correção pedra a pedra fica no próprio teclado.
 */
export function CartaoFeedback({
  pergunta,
  resposta,
  aoAvancar,
}: {
  pergunta: PerguntaTreino
  resposta: RespostaDada
  aoAvancar: () => void
}) {
  const { t } = useI18n()
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const [analisando, setAnalisando] = useState(false)
  const descarte = pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten'
  const batida = pergunta.tipo === 'yaku' || pergunta.tipo === 'pontos'
  // Na mão de 14 do descarte, as pedras úteis são de cada descarte (na lista de descartes). A mão pronta não tem.
  const uteis = useMemo(() => (descarte || batida ? [] : pedrasUteis(pergunta.mao)), [descarte, batida, pergunta.mao])
  const totalUteis = uteis.reduce((soma, { restantes }) => soma + restantes, 0)
  const tenpai = pergunta.tipo === 'esperas' || (pergunta.tipo === 'shanten' && pergunta.resposta === 0)
  const parcial = resposta.nota > 0 && resposta.nota < 1
  const classe = resposta.nota === 1 ? 'certa' : parcial ? 'aceitavel' : 'errada'
  const icone = resposta.nota === 1 ? 'fa-circle-check' : parcial ? 'fa-circle-half-stroke' : 'fa-circle-xmark'
  const titulo =
    pergunta.tipo === 'pontos'
      ? t('training.points.title', { n: Math.round(resposta.nota * PONTOS_POR_MAO), max: PONTOS_POR_MAO })
      : t(`training.feedback.${resposta.nota === 1 ? 'right' : parcial ? 'acceptableTitle' : 'wrong'}`)
  const forma = useMemo(() => (pergunta.tipo === 'esperas' ? formaDaEspera(pergunta.mao) : null), [pergunta])

  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <section className={`treino-feedback ${classe}`} aria-labelledby="treino-feedback-titulo">
      <header className="treino-feedback-topo">
        <h3 id="treino-feedback-titulo" ref={tituloRef} tabIndex={-1}>
          <i className={`fas ${icone}`} aria-hidden="true" /> {titulo}
        </h3>
        {resposta.nota > 0 && (
          <span className="treino-xp">
            {resposta.xp > 0 ? t('training.feedback.xp', { n: resposta.xp }) : t('training.feedback.xpCap')}
          </span>
        )}
      </header>

      {resposta.bonus > 0 && (
        <p className="treino-bonus">
          <i className="fas fa-fire" aria-hidden="true" />{' '}
          {t('training.feedback.streakBonus', { xp: resposta.bonus, n: SEQUENCIA_DO_BONUS })}
        </p>
      )}
      {pergunta.tipo === 'shanten' && (
        <p>
          {t('training.feedback.answer', { answer: rotuloShanten(t, pergunta.resposta) })}
          {' · '}
          {t('training.feedback.closest', { form: t(`training.forms.${pergunta.forma}`) })}
        </p>
      )}
      {pergunta.tipo === 'esperas' && (
        <>
          {forma && <p>{t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${forma}`) })}</p>}
          {!resposta.certa && <p className="treino-feedback-legenda">{t('training.feedback.keyboardLegend')}</p>}
        </>
      )}
      {pergunta.tipo === 'ukeire' && !resposta.certa && (
        <p className="treino-feedback-legenda">{t('training.feedback.keyboardLegendUseful')}</p>
      )}

      {descarte && typeof resposta.resposta === 'string' && (
        <>
          {resposta.nota === 0.5 && <p className="treino-feedback-legenda">{t('training.feedback.acceptableHelp')}</p>}
          <CorrecaoDescarte pergunta={pergunta} escolhida={resposta.resposta} />
          <button type="button" className="btn-contorno treino-botao-analisar" onClick={() => setAnalisando(true)}>
            <i className="fas fa-magnifying-glass-chart" aria-hidden="true" /> {t('training.feedback.analyze')}
          </button>
        </>
      )}

      {pergunta.tipo === 'yaku' && <CorrecaoBatida pergunta={pergunta} />}
      {pergunta.tipo === 'pontos' && typeof resposta.resposta === 'object' && 'opcao' in resposta.resposta && (
        <CorrecaoPontos pergunta={pergunta} resposta={resposta.resposta} />
      )}
      {pergunta.tipo === 'yaku' && !resposta.certa && (
        <p className="treino-feedback-legenda">{t('training.feedback.yakuLegend')}</p>
      )}

      {!descarte && !batida && (
        <>
          <p className="treino-feedback-rotulo">
            {t(tenpai ? 'training.feedback.waits' : 'training.feedback.useful', {
              kinds: uteis.length,
              tiles: totalUteis,
            })}
          </p>
          <ul className="treino-uteis">
            {uteis.map(({ pedra, restantes }) => (
              <li key={pedra} aria-label={t('training.feedback.remaining', { tile: nomePedraAcessivel(pedra), n: restantes })}>
                <PedraYaku pedra={pedra} />
                <span aria-hidden="true">×{restantes}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" className="treino-botao-principal" onClick={aoAvancar}>
        {t('training.feedback.next')}
      </button>
      {analisando && <ModalAnalisarMao mao={pergunta.mao} aoFechar={() => setAnalisando(false)} />}
    </section>
  )
}
