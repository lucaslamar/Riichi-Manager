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
} from '../logica/batida'
import type { PerguntaPontos, RespostaPontos as Resposta, RespostaYaku as RespostaDosYaku } from '../logica/tipos'
import { BatidaTreino } from './BatidaTreino'
import { ComposicaoFu } from './ComposicaoFu'
import { ListaYakuTreino } from './ListaYakuTreino'
import { ModalEtapa } from './ModalEtapa'
import { RespostaYaku } from './RespostaYaku'
import { textoDoHanFu, textoDoPagamento } from './textosPontos'

type Etapa = 'yaku' | 'hanFu' | 'correcao' | 'pontuacao'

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
 * Yaku e as doras. Depois o han e o fu nos steppers da Calculadora de Han e Fu.
 * Por fim o pagamento entre 4 valores, que saem do han e do fu certos. O
 * resultado de cada etapa abre numa folha (`ModalEtapa`), com os pontos no
 * título, o que errou e o botão da etapa seguinte.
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
  const fuDaResposta = han >= HAN_DO_MANGAN ? null : fu
  const depoisDosYaku = etapa !== 'yaku'
  const correcao = etapa === 'correcao' || etapa === 'pontuacao' ? corrigirHanFu(pergunta, han, fuDaResposta) : null

  // A etapa nova entra embaixo: a tela desce até ela.
  useEffect(() => {
    const alvo = etapa === 'hanFu' ? controlesRef.current : etapa === 'pontuacao' ? pagamentoRef.current : null
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    alvo?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
  }, [etapa])

  const pontosHanFu = correcao?.pontos ?? 0
  const tituloHanFu =
    pontosHanFu === 3
      ? t('training.points.toastBoth', { n: pontosHanFu })
      : pontosHanFu > 0
        ? t('training.points.toastOne', { n: pontosHanFu })
        : t('training.points.toastNone')

  const escolher = (opcao: number) => {
    if (respostaYaku) aoResponder({ yaku: respostaYaku, han, fu: fuDaResposta, opcao })
  }

  const estadoDaOpcao = (opcao: number) => {
    if (!resposta) return ''
    if (opcao === pergunta.resposta) return 'certa'
    return opcao === resposta.opcao ? 'errada' : ''
  }

  return (
    <div className="treino-resposta-pontos">
      <BatidaTreino batida={pergunta.batida} />
      <RespostaYaku
        batida={pergunta.batida}
        pergunta={pergunta.yaku}
        resposta={respostaYaku}
        aoResponder={setRespostaYaku}
        rotuloSeguir={t('training.points.nextHanFu')}
        aoSeguir={() => setEtapa('hanFu')}
      />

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
        <button type="button" className="treino-botao-principal treino-confirmar" onClick={() => setEtapa('correcao')}>
          {t('training.session.confirm')}
        </button>
      )}

      {etapa === 'correcao' && (
        <ModalEtapa
          titulo={tituloHanFu}
          tom={pontosHanFu === 3 ? 'certa' : pontosHanFu > 0 ? 'aceitavel' : 'errada'}
          rotuloSeguir={t('training.points.next')}
          aoSeguir={() => setEtapa('pontuacao')}
        >
          <p className="treino-resumo-pontos">{textoDoHanFu(t, pergunta.opcoes[pergunta.resposta])}</p>
          {correcao?.fuCerto === null && <p className="treino-feedback-legenda">{t('training.points.fuDoesNotCount')}</p>}
          <div className="modal-resultado treino-detalhe-pontos">
            <ListaYakuTreino linhas={linhasDaCorrecao(pergunta)} />
            <ComposicaoFu detalhes={pergunta.fuDetalhes} fu={pergunta.fu} />
          </div>
        </ModalEtapa>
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
