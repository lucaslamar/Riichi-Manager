import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { ControleFu, ControleHan } from '@/dominios/calculadora-han-fu/interface/componentes/ControlesHanFu'
import '@/dominios/calculadora-han-fu/interface/estilos/han-fu.css'
import {
  corrigirHanFu,
  dorasDaBatida,
  FU_DO_TREINO,
  HAN_DO_MANGAN,
  HAN_DO_TREINO,
  NOME_DA_DORA,
  patamarDoHan,
  PONTOS_DA_PONTUACAO,
  PONTOS_DOS_YAKU,
  yakuCertos,
} from '../logica/batida'
import type { PerguntaPontos, RespostaPontos as Resposta, RespostaYaku as RespostaDosYaku } from '../logica/tipos'
import { AvisoPontos } from './AvisoPontos'
import { ComposicaoFu } from './ComposicaoFu'
import { ListaYakuTreino } from './ListaYakuTreino'
import { RespostaYaku } from './RespostaYaku'
import { textoDoHanFu, textoDoPagamento } from './textosPontos'

type Etapa = 'yaku' | 'yakuCorrigido' | 'hanFu' | 'correcao' | 'pontuacao'

/** Yaku da mão com o han de cada um, e as doras que a mão tem (Dora, Ura-dora e Aka dora). */
function linhasDaCorrecao(pergunta: PerguntaPontos): [string, number][] {
  const doras = dorasDaBatida(pergunta.batida)
  return [
    ...pergunta.yakuComHan,
    ...(Object.keys(NOME_DA_DORA) as (keyof typeof NOME_DA_DORA)[])
      .filter((dora) => doras[dora] > 0)
      .map((dora): [string, number] => [NOME_DA_DORA[dora], doras[dora]]),
  ]
}

/** Rótulo de quem paga, acima das opções. */
function chaveDoPagamento(pergunta: PerguntaPontos): string {
  const { pagamento } = pergunta.opcoes[0]
  if ('ron' in pagamento) return 'training.points.payRon'
  return 'todos' in pagamento ? 'training.points.payAllLabel' : 'training.points.paySplitLabel'
}

/**
 * Calcular pontos em três etapas (pedidos do usuário em 03/12/2026). Primeiro os
 * Yaku e as doras, com o resumo do que errou. Depois o han e o fu nos steppers
 * da Calculadora de Han e Fu, e a correção com os Yaku com o han e a composição
 * do fu. Por fim o pagamento entre 4 valores, que saem do han e do fu certos.
 * Cada etapa mostra um aviso rápido com os pontos ganhos.
 */
export function RespostaPontos({
  pergunta,
  resposta,
  aoResponder,
}: {
  pergunta: PerguntaPontos
  resposta: Resposta | null
  aoResponder: (resposta: Resposta) => void
}) {
  const { t, idioma } = useI18n()
  const [etapa, setEtapa] = useState<Etapa>('yaku')
  const [respostaYaku, setRespostaYaku] = useState<RespostaDosYaku | null>(null)
  const controlesRef = useRef<HTMLDivElement>(null)
  const pagamentoRef = useRef<HTMLParagraphElement>(null)
  const [han, setHan] = useState(1)
  const [fu, setFu] = useState(30)
  const [aviso, setAviso] = useState<{ texto: string; chave: number } | null>(null)
  const fuDaResposta = han >= HAN_DO_MANGAN ? null : fu
  const depoisDosYaku = etapa !== 'yaku' && etapa !== 'yakuCorrigido'
  const correcao = etapa === 'correcao' || etapa === 'pontuacao' ? corrigirHanFu(pergunta, han, fuDaResposta) : null
  const avisar = (texto: string) => setAviso((anterior) => ({ texto, chave: (anterior?.chave ?? 0) + 1 }))

  // A etapa nova entra embaixo: a tela desce até ela.
  useEffect(() => {
    const alvo = etapa === 'hanFu' ? controlesRef.current : etapa === 'pontuacao' ? pagamentoRef.current : null
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    alvo?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
  }, [etapa])

  const confirmarYaku = (dada: RespostaDosYaku) => {
    avisar(
      yakuCertos(pergunta.yaku.resposta, dada)
        ? t('training.points.toastYakuRight', { n: PONTOS_DOS_YAKU })
        : t('training.points.toastYakuWrong'),
    )
    setRespostaYaku(dada)
    setEtapa('yakuCorrigido')
  }

  const confirmarHanFu = () => {
    const { pontos } = corrigirHanFu(pergunta, han, fuDaResposta)
    avisar(
      pontos === 3
        ? t('training.points.toastBoth', { n: pontos })
        : pontos > 0
          ? t('training.points.toastOne', { n: pontos })
          : t('training.points.toastNone'),
    )
    setEtapa('correcao')
  }

  const escolher = (opcao: number) => {
    avisar(
      opcao === pergunta.resposta
        ? t('training.points.toastScore', { n: PONTOS_DA_PONTUACAO })
        : t('training.points.toastScoreWrong'),
    )
    if (respostaYaku) aoResponder({ yaku: respostaYaku, han, fu: fuDaResposta, opcao })
  }

  const estadoDaOpcao = (opcao: number) => {
    if (!resposta) return ''
    if (opcao === pergunta.resposta) return 'certa'
    return opcao === resposta.opcao ? 'errada' : ''
  }

  return (
    <div className="treino-resposta-pontos">
      <AvisoPontos texto={aviso?.texto ?? null} chave={aviso?.chave ?? 0} />
      <RespostaYaku pergunta={pergunta.yaku} resposta={respostaYaku} aoResponder={confirmarYaku} />

      {etapa === 'yakuCorrigido' && (
        <button type="button" className="treino-botao-principal treino-confirmar" onClick={() => setEtapa('hanFu')}>
          {t('training.points.nextHanFu')}
        </button>
      )}

      {depoisDosYaku && (
        <div ref={controlesRef} className="controles-principais-han-fu treino-controles-pontos">
          <ControleHan
            han={han}
            aoMudarHan={setHan}
            maximo={HAN_DO_TREINO}
            descricao={patamarDoHan(han)}
            correcao={
              correcao
                ? {
                    certo: correcao.hanCerto,
                    valorCerto: correcao.hanCerto ? undefined : t('training.points.was', { n: pergunta.han }),
                  }
                : undefined
            }
          />
          <ControleFu
            han={han}
            fu={fu}
            fuDisponiveis={FU_DO_TREINO}
            aoMudarFu={setFu}
            travarNoLimite
            descricaoNoLimite={t('training.points.fuFromMangan')}
            correcao={
              correcao && correcao.fuCerto !== null && fuDaResposta !== null
                ? {
                    certo: correcao.fuCerto,
                    valorCerto: correcao.fuCerto ? undefined : t('training.points.was', { n: pergunta.fu }),
                  }
                : undefined
            }
          />
        </div>
      )}
      {correcao && correcao.fuCerto === null && (
        <p className="treino-feedback-legenda">{t('training.points.fuDoesNotCount')}</p>
      )}

      {etapa === 'hanFu' && (
        <button type="button" className="treino-botao-principal treino-confirmar" onClick={confirmarHanFu}>
          {t('training.session.confirm')}
        </button>
      )}

      {correcao && (
        <div className="modal-resultado treino-detalhe-pontos">
          <ListaYakuTreino linhas={linhasDaCorrecao(pergunta)} />
          <ComposicaoFu detalhes={pergunta.fuDetalhes} fu={pergunta.fu} />
        </div>
      )}

      {etapa === 'correcao' && (
        <button type="button" className="treino-botao-principal treino-confirmar" onClick={() => setEtapa('pontuacao')}>
          {t('training.points.next')}
        </button>
      )}

      {etapa === 'pontuacao' && (
        <>
          <p ref={pagamentoRef} className="treino-rotulo-pagamento">
            {t(chaveDoPagamento(pergunta))}
          </p>
          <div className="treino-opcoes" role="group" aria-label={t('training.session.options')}>
            {pergunta.opcoes.map((opcao, indice) => (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: as opções não mudam durante a pergunta
                key={indice}
                type="button"
                className={`treino-opcao treino-opcao-pontos ${estadoDaOpcao(indice)}`}
                disabled={resposta !== null}
                aria-pressed={resposta ? indice === resposta.opcao : undefined}
                onClick={() => escolher(indice)}
              >
                <span>{textoDoPagamento(t, idioma, opcao.pagamento)}</span>
                {resposta && <small>{textoDoHanFu(t, opcao)}</small>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
