import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { ControleFu, ControleHan } from '@/dominios/calculadora-han-fu/interface/componentes/ControlesHanFu'
import { movimentoReduzido } from '@/compartilhado/preferencias/movimentoReduzido'
import '@/dominios/calculadora-han-fu/interface/estilos/han-fu.css'
import {
  corrigirHanFu,
  FU_DO_TREINO,
  HAN_DO_MANGAN,
  HAN_DO_TREINO,
  linhasDaCorrecao,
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
 * título, o que errou e o botão da etapa seguinte. O desafio de pontuação do
 * Desafio do dia começa no han e fu (`semYaku`) e vai do Confirmar direto ao
 * pagamento, com a correção do han e do fu nos próprios steppers.
 */
export function RespostaPontos({
  pergunta,
  resposta,
  aoResponder,
  semYaku = false,
}: {
  pergunta: PerguntaPontos
  resposta: Resposta | null
  aoResponder: (resposta: Resposta) => void
  semYaku?: boolean
}) {
  const { t, idioma } = useI18n()
  const [etapa, setEtapa] = useState<Etapa>(semYaku ? 'hanFu' : 'yaku')
  const [respostaYaku, setRespostaYaku] = useState<RespostaDosYaku | null>(null)
  const controlesRef = useRef<HTMLDivElement>(null)
  const pagamentoRef = useRef<HTMLParagraphElement>(null)
  const [han, setHan] = useState(1)
  const [fu, setFu] = useState(30)
  const fuDaResposta = han >= HAN_DO_MANGAN ? null : fu
  const depoisDosYaku = etapa !== 'yaku'
  const correcao = etapa === 'correcao' || etapa === 'pontuacao' ? corrigirHanFu(pergunta, han, fuDaResposta) : null

  // A etapa nova entra embaixo: a tela desce até ela. Sem os Yaku, o han e fu já é a primeira e fica onde está.
  useEffect(() => {
    const alvo =
      etapa === 'hanFu' && !semYaku ? controlesRef.current : etapa === 'pontuacao' ? pagamentoRef.current : null
    const reduzido = movimentoReduzido()
    alvo?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
  }, [etapa, semYaku])

  const pontosHanFu = correcao?.pontos ?? 0
  const tituloHanFu =
    pontosHanFu === 3
      ? t('training.points.toastBoth', { n: pontosHanFu })
      : pontosHanFu > 0
        ? t('training.points.toastOne', { n: pontosHanFu })
        : t('training.points.toastNone')

  const escolher = (opcao: number) => {
    const yaku = semYaku ? pergunta.yaku.resposta : respostaYaku
    if (yaku) aoResponder({ yaku, han, fu: fuDaResposta, opcao })
  }

  const estadoDaOpcao = (opcao: number) => {
    if (!resposta) return ''
    if (opcao === pergunta.resposta) return 'certa'
    return opcao === resposta.opcao ? 'errada' : ''
  }

  return (
    <div className="treino-resposta-pontos">
      <BatidaTreino batida={pergunta.batida} />
      {!semYaku && (
        <RespostaYaku
          batida={pergunta.batida}
          pergunta={pergunta.yaku}
          resposta={respostaYaku}
          aoResponder={setRespostaYaku}
          rotuloSeguir={t('training.points.nextHanFu')}
          aoSeguir={() => setEtapa('hanFu')}
        />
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
        <button type="button" className="treino-botao-principal treino-confirmar" onClick={() => setEtapa(semYaku ? 'pontuacao' : 'correcao')}>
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
