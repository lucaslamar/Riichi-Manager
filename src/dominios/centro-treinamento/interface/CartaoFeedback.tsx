import { useMemo, useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { corrigirHanFu, PONTOS_DA_PONTUACAO, PONTOS_DOS_YAKU, PONTOS_POR_MAO, yakuCertos } from '../logica/batida'
import { formaDaEspera, pedrasUteis, SEQUENCIA_DO_BONUS } from '../logica/sessao'
import type { PerguntaDescarte, PerguntaPontos, PerguntaTreino, RespostaPontos } from '../logica/tipos'
import { ModalAnalisarMao } from './ModalAnalisarMao'
import { ModalEtapa } from './ModalEtapa'
import { LeituraAprender } from './LeituraAprender'
import { entradaDaMao, lerOpcao } from '@/dominios/analisador-descarte/logica'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { textoDoHanFu, textoDoPagamento } from './textosPontos'
import { BotaoDesafiarAmigo } from '@/dominios/desafio-amigo/interface/BotaoDesafiarAmigo'
import type { RespostaDada } from './useTreino'

/** Descartes mostrados na correção: os 4 melhores e, se ficou de fora, o escolhido. */
const DESCARTES_NA_CORRECAO = 4

function CorrecaoDescarte({ pergunta, escolhida }: { pergunta: PerguntaDescarte; escolhida: string }) {
  const { t } = useI18n()
  const linhas = pergunta.opcoes.slice(0, DESCARTES_NA_CORRECAO)
  const fora = pergunta.opcoes.find(({ pedra }) => pedra === escolhida && !linhas.some((linha) => linha.pedra === pedra))
  // Pedras boas de cada linha em 1-shanten (só explica: a nota continua pelas pedras úteis).
  const leituras = useMemo(() => {
    const entrada = entradaDaMao(parseMao(pergunta.mao))
    return new Map(pergunta.opcoes.map(({ pedra }) => [pedra, lerOpcao(entrada, { pedra })]))
  }, [pergunta])
  const boas = (pedra: string) => leituras.get(pedra)?.pedrasBoas
  // Além das pedras úteis: o descarte de mesmo shanten com mais compras que levam a espera boa (meia pedra para a ruim).
  const melhor = pergunta.opcoes[0]
  const pelaForma = pergunta.opcoes
    .filter((opcao) => opcao.shanten === melhor?.shanten && leituras.get(opcao.pedra)?.aceitacaoPesada !== undefined)
    .sort((a, b) => (leituras.get(b.pedra)?.aceitacaoPesada ?? 0) - (leituras.get(a.pedra)?.aceitacaoPesada ?? 0))[0]
  const outraPelaForma =
    pelaForma && !pergunta.resposta.includes(pelaForma.pedra) &&
    (leituras.get(pelaForma.pedra)?.aceitacaoPesada ?? 0) > (leituras.get(pergunta.resposta[0])?.aceitacaoPesada ?? 0)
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
            {boas(pedra) !== undefined && total > 0 && ` · ${t('discardAnalyzer.reading.goodShort', { count: boas(pedra) ?? 0 })}`}
          </span>
          {rotulo(pedra) && <strong>{rotulo(pedra)}</strong>}
          {pedra === escolhida && <span className="sr-only">{t('training.feedback.yourChoice')}</span>}
        </li>
      ))}
      {outraPelaForma && pelaForma && (
        <li className="treino-descartes-nota">
          <i className="fas fa-lightbulb" aria-hidden="true" />{' '}
          {t('discardAnalyzer.reading.shapeNote', {
            tile: nomePedraAcessivel(pelaForma.pedra),
            boas: leituras.get(pelaForma.pedra)?.pedrasBoas ?? 0,
            total: pelaForma.total,
          })}
        </li>
      )}
    </ul>
  )
}

function BotaoJogarMao({ aoJogar }: { aoJogar: () => void }) {
  const { t } = useI18n()
  return (
    <button type="button" className="btn-contorno treino-botao-analisar" onClick={aoJogar}>
      <i className="fas fa-chess-board" aria-hidden="true" /> {t('training.feedback.playHand')}
    </button>
  )
}

/** Pontos: o han e o fu certos com o pagamento, e os pontos de cada etapa. */
function CorrecaoPontos({ pergunta, resposta }: { pergunta: PerguntaPontos; resposta: RespostaPontos }) {
  const { t, idioma } = useI18n()
  const certa = pergunta.opcoes[pergunta.resposta]
  const hanFu = corrigirHanFu(pergunta, resposta.han, resposta.fu).pontos
  const pontuacao = resposta.opcao === pergunta.resposta ? PONTOS_DA_PONTUACAO : 0
  const yaku = yakuCertos(pergunta.yaku.resposta, resposta.yaku) ? PONTOS_DOS_YAKU : 0
  return (
    <>
      <p className="treino-resumo-pontos">
        {textoDoHanFu(t, certa)} = {textoDoPagamento(t, idioma, certa.pagamento)}
      </p>
      <p className="treino-feedback-legenda">{t('training.points.breakdown', { yaku, hanFu, score: pontuacao })}</p>
    </>
  )
}

/**
 * Correção depois de cada resposta, numa folha (`ModalEtapa`) em todos os modos
 * (pedido do usuário em 05/12/2026): certo ou errado, o XP, a resposta certa e as
 * pedras úteis da mão com quantas restam (as esperas, quando está em tenpai). Nas
 * Esperas e nas Pedras úteis, a correção pedra a pedra fica no próprio teclado:
 * fechar a folha deixa o teclado à vista, com o Próxima no fim da tela. O
 * Desafio do dia usa a mesma folha, com o próprio XP em `topo` e o seu botão.
 * No fim, o "Desafiar amigo" manda a mesma mão por link (menos nos Pontos).
 */
export function CartaoFeedback({
  pergunta,
  resposta,
  aoAvancar,
  rotuloSeguir,
  topo,
  aoJogarMao,
}: {
  pergunta: PerguntaTreino
  resposta: RespostaDada
  aoAvancar: () => void
  rotuloSeguir?: string
  /** No lugar do XP e do bônus do Treino. */
  topo?: ReactNode
  /** "Jogar esta mão" no Simulador, nas mãos de descarte e de pedras úteis. */
  aoJogarMao?: (mao: string) => void
}) {
  const { t } = useI18n()
  const [analisando, setAnalisando] = useState(false)
  const descarte = pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten'
  const batida = pergunta.tipo === 'pontos'
  // Na mão de 14 do descarte, as pedras úteis são de cada descarte (na lista de descartes). A mão pronta não tem.
  const uteis = useMemo(() => (descarte || batida ? [] : pedrasUteis(pergunta.mao)), [descarte, batida, pergunta.mao])
  const totalUteis = uteis.reduce((soma, { restantes }) => soma + restantes, 0)
  const tenpai = pergunta.tipo === 'esperas' || (pergunta.tipo === 'shanten' && pergunta.resposta === 0)
  const parcial = resposta.nota > 0 && resposta.nota < 1
  const classe = resposta.nota === 1 ? 'certa' : parcial ? 'aceitavel' : 'errada'
  const titulo =
    pergunta.tipo === 'pontos'
      ? t('training.points.title', { n: Math.round(resposta.nota * PONTOS_POR_MAO), max: PONTOS_POR_MAO })
      : t(`training.feedback.${resposta.nota === 1 ? 'right' : parcial ? 'acceptableTitle' : 'wrong'}`)
  const forma = useMemo(() => (pergunta.tipo === 'esperas' ? formaDaEspera(pergunta.mao) : null), [pergunta])

  return (
    <>
      <ModalEtapa
        titulo={titulo}
        tom={classe}
        rotuloSeguir={rotuloSeguir ?? t(batida ? 'training.points.nextHand' : 'training.feedback.next')}
        aoSeguir={aoAvancar}
      >
        {topo}
        {!topo && resposta.nota > 0 && (
          <p className="treino-xp">
            {resposta.xp > 0 ? t('training.feedback.xp', { n: resposta.xp }) : t('training.feedback.xpCap')}
          </p>
        )}
        {!topo && resposta.bonus > 0 && (
          <p className="treino-bonus">
            <i className="fas fa-fire" aria-hidden="true" />{' '}
            {t('training.feedback.streakBonus', { xp: resposta.bonus, n: SEQUENCIA_DO_BONUS })}
          </p>
        )}

        {pergunta.tipo === 'pontos' && typeof resposta.resposta === 'object' && 'opcao' in resposta.resposta && (
          <CorrecaoPontos pergunta={pergunta} resposta={resposta.resposta} />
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
        {pergunta.tipo === 'ukeire' && aoJogarMao && <BotaoJogarMao aoJogar={() => aoJogarMao(pergunta.mao)} />}
        {pergunta.tipo === 'ukeire' && !resposta.certa && (
          <p className="treino-feedback-legenda">{t('training.feedback.keyboardLegendUseful')}</p>
        )}
        {descarte && typeof resposta.resposta === 'string' && (
          <>
            {resposta.nota === 0.5 && <p className="treino-feedback-legenda">{t('training.feedback.acceptableHelp')}</p>}
            <CorrecaoDescarte pergunta={pergunta} escolhida={resposta.resposta} />
            <LeituraAprender
              mao={pergunta.mao}
              descarte={pergunta.resposta[0]}
              total={pergunta.opcoes.find(({ pedra }) => pedra === pergunta.resposta[0])?.total ?? 0}
            />
            <button type="button" className="btn-contorno treino-botao-analisar" onClick={() => setAnalisando(true)}>
              <i className="fas fa-magnifying-glass-chart" aria-hidden="true" /> {t('training.feedback.analyze')}
            </button>
            {aoJogarMao && <BotaoJogarMao aoJogar={() => aoJogarMao(pergunta.mao)} />}
          </>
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
            <LeituraAprender mao={pergunta.mao} total={totalUteis} />
          </>
        )}
        <BotaoDesafiarAmigo pergunta={pergunta} />
      </ModalEtapa>
      {analisando && <ModalAnalisarMao mao={pergunta.mao} aoFechar={() => setAnalisando(false)} />}
    </>
  )
}
