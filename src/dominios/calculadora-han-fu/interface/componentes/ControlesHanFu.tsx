import type { ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import {
  HAN_MAXIMO,
  HAN_MINIMO,
  HONBA_MAXIMO,
  formatarPontos,
  obterYakumanMultiplo,
  type CelulaReferenciaHanFu,
  type LimiteReferenciaHanFu,
  type PagamentosReferenciaHanFu,
  type ReferenciaRapidaHanFu,
  type ResultadoPontuacaoHanFu,
} from '../../logica'
import BotaoTutorialHanFu from '../modais/tutorial-han-fu/BotaoTutorialHanFu'

interface PropsControleNumerico {
  rotulo: string
  valor: number
  minimo: number
  maximo: number
  ariaMenos: string
  ariaMais: string
  aoMudar: (valor: number) => void
  aoDiminuir?: () => void
  aoAumentar?: () => void
  desabilitarMenos?: boolean
  desabilitarMais?: boolean
  desabilitarControle?: boolean
  descricao?: string | null
  valorExibido?: string
  /** Campo de digitar no lugar do número. */
  campo?: ReactNode
  /** Correção (Treino): borda verde ou vermelha, com o valor certo ao lado quando errou. */
  correcao?: CorrecaoControle
}

/** Estado de um stepper depois de responder no Treino. Trava os botões sem apagar o valor. */
export interface CorrecaoControle {
  certo: boolean
  /** Texto com o valor certo, quando errou ("Era 40"). */
  valorCerto?: string
}

export function ControleNumericoHanFu({
  rotulo,
  valor,
  minimo,
  maximo,
  ariaMenos,
  ariaMais,
  aoMudar,
  aoDiminuir,
  aoAumentar,
  desabilitarMenos,
  desabilitarMais,
  desabilitarControle,
  descricao,
  valorExibido,
  campo,
  correcao,
}: PropsControleNumerico) {
  const travado = desabilitarControle || correcao !== undefined
  const menosDesabilitado = travado || (desabilitarMenos ?? valor <= minimo)
  const maisDesabilitado = travado || (desabilitarMais ?? valor >= maximo)
  const estado = correcao ? (correcao.certo ? 'certo' : 'errado') : ''

  return (
    <section
      className={`controle-han-fu ${desabilitarControle ? 'desabilitado' : ''} ${estado}`}
      aria-label={rotulo}
    >
      <span className="controle-han-fu-rotulo">{rotulo}</span>
      <div className="controle-han-fu-corpo">
        <button
          type="button"
          className="botao-stepper-han-fu"
          aria-label={ariaMenos}
          disabled={menosDesabilitado}
          onClick={() => (aoDiminuir ? aoDiminuir() : aoMudar(Math.max(minimo, valor - 1)))}
        >
          <span aria-hidden="true">-</span>
        </button>
        <strong>{campo ?? valorExibido ?? valor}</strong>
        <button
          type="button"
          className="botao-stepper-han-fu"
          aria-label={ariaMais}
          disabled={maisDesabilitado}
          onClick={() => (aoAumentar ? aoAumentar() : aoMudar(Math.min(maximo, valor + 1)))}
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
      {descricao ? <span className="aviso-fu-han-fu">{descricao}</span> : null}
      {correcao?.valorCerto && <span className="controle-han-fu-certo">{correcao.valorCerto}</span>}
    </section>
  )
}

export function ControleHan({
  han,
  aoMudarHan,
  maximo = HAN_MAXIMO,
  descricao,
  correcao,
}: {
  han: number
  aoMudarHan: (han: number) => void
  /** O Treino para em 13. */
  maximo?: number
  /** Texto embaixo do número (o patamar, no Treino). */
  descricao?: string | null
  correcao?: CorrecaoControle
}) {
  const { t } = useI18n()
  const yakumanMultiplo = obterYakumanMultiplo(han)
  const valorExibido = han >= 14 ? `${yakumanMultiplo}Y` : String(han)

  return (
    <ControleNumericoHanFu
      rotulo={t('hanFu.han')}
      valor={han}
      minimo={HAN_MINIMO}
      maximo={maximo}
      ariaMenos={t('hanFu.decreaseHan')}
      ariaMais={t('hanFu.increaseHan')}
      aoMudar={aoMudarHan}
      valorExibido={valorExibido}
      descricao={descricao}
      correcao={correcao}
    />
  )
}

export function ControleFu({
  fu,
  han,
  fuDisponiveis,
  aoMudarFu,
  travarNoLimite,
  descricaoNoLimite,
  correcao,
}: {
  fu: number
  han: number
  fuDisponiveis: number[]
  aoMudarFu: (fu: number) => void
  /** Treino: do Mangan (5 han) para cima o fu não conta e o stepper trava. */
  travarNoLimite?: boolean
  descricaoNoLimite?: string
  correcao?: CorrecaoControle
}) {
  const { t } = useI18n()
  const modoYakuman = obterYakumanMultiplo(han) > 0 || (travarNoLimite === true && han >= 5)
  const indiceAtual = Math.max(0, fuDisponiveis.indexOf(fu))
  const fuAnterior = fuDisponiveis[Math.max(0, indiceAtual - 1)]
  const proximoFu = fuDisponiveis[Math.min(fuDisponiveis.length - 1, indiceAtual + 1)]

  return (
    <ControleNumericoHanFu
      rotulo={t('hanFu.fu')}
      valor={fu}
      minimo={fuDisponiveis[0] ?? 20}
      maximo={fuDisponiveis[fuDisponiveis.length - 1] ?? 110}
      ariaMenos={t('hanFu.decreaseFu')}
      ariaMais={t('hanFu.increaseFu')}
      aoMudar={aoMudarFu}
      aoDiminuir={() => aoMudarFu(fuAnterior)}
      aoAumentar={() => aoMudarFu(proximoFu)}
      desabilitarMenos={indiceAtual <= 0 || modoYakuman}
      desabilitarMais={indiceAtual >= fuDisponiveis.length - 1 || modoYakuman}
      desabilitarControle={modoYakuman}
      descricao={
        travarNoLimite && han >= 5
          ? descricaoNoLimite
          : modoYakuman
            ? t('hanFu.yakumanFuHint')
            : han >= 5
              ? t('hanFu.limitFuHint')
              : null
      }
      correcao={correcao}
    />
  )
}

export function ControleHonba({
  honba,
  aoMudarHonba,
}: {
  honba: number
  aoMudarHonba: (valor: number) => void
}) {
  const { t } = useI18n()
  return (
    <ControleNumericoHanFu
      rotulo={t('hanFu.honba')}
      valor={honba}
      minimo={0}
      maximo={HONBA_MAXIMO}
      ariaMenos={t('hanFu.decreaseHonba')}
      ariaMais={t('hanFu.increaseHonba')}
      aoMudar={aoMudarHonba}
    />
  )
}

export function CardResultadoHanFu({ resultado }: { resultado: ResultadoPontuacaoHanFu }) {
  const { t } = useI18n()
  const tsumoSanma = resultado.variante === 'sanma' && resultado.tipoVitoria === 'tsumo'
  const detalhe = tsumoSanma
    ? resultado.ehDealer
      ? t('sanma.deCada', { pontos: formatarPontos(resultado.tsumo?.all ?? 0) })
      : `${t('sanma.doDealer')} ${formatarPontos(resultado.tsumo?.dealer ?? 0)} / ${t('sanma.doNaoDealer')} ${formatarPontos(resultado.tsumo?.nonDealer ?? 0)}`
    : resultado.tipoVitoria === 'ron'
      ? t('hanFu.ronDetail', { points: formatarPontos(resultado.ron ?? resultado.principal) })
      : resultado.ehDealer
        ? t('hanFu.dealerTsumoDetail', { points: formatarPontos(resultado.tsumo?.all ?? 0) })
        : t('hanFu.nonDealerTsumoDetail', {
            dealer: formatarPontos(resultado.tsumo?.dealer ?? 0),
            nonDealer: formatarPontos(resultado.tsumo?.nonDealer ?? 0),
          })

  return (
    <section className="resultado-han-fu" aria-live="polite" aria-label={t('hanFu.result')}>
      <div className="resultado-han-fu-topo">
        <span>{resultado.descricao}</span>
        {resultado.honba > 0 ? (
          <span>{t('hanFu.honbaCount', { count: resultado.honba })}</span>
        ) : null}
      </div>
      {resultado.modoYakuman ? (
        <span className="resultado-yakuman-han-fu">{resultado.nomeCategoria}</span>
      ) : null}
      {tsumoSanma ? <span className="resultado-han-fu-total-sanma">{t('sanma.totalRecebido')}</span> : null}
      <strong>{resultado.totalFormatado}</strong>
      <span className="resultado-han-fu-pontos">{t('hanFu.pointsSuffix')}</span>
      <div className="detalhe-han-fu">{detalhe}</div>
      {resultado.ehLimite && !resultado.modoYakuman ? (
        <div className="badge-limite-han-fu">{resultado.nomeCategoria}</div>
      ) : null}
    </section>
  )
}

export function SeletorDealer({
  isOya,
  aoMudar,
}: {
  isOya: boolean
  aoMudar: (valor: boolean) => void
}) {
  const { t } = useI18n()
  return (
    <section className="grupo-seletor-han-fu" aria-label={t('hanFu.isDealer')}>
      <span>
        {t('hanFu.isDealer')}{' '}
        <span className="kanji-seletor-han-fu" lang="ja" aria-hidden="true">
          親
        </span>
      </span>
      <div className="seletor-segmentado-han-fu">
        {[
          { valor: true, rotulo: t('hanFu.yes') },
          { valor: false, rotulo: t('hanFu.no') },
        ].map((opcao) => (
          <button
            key={String(opcao.valor)}
            type="button"
            className={isOya === opcao.valor ? 'ativo' : undefined}
            aria-pressed={isOya === opcao.valor}
            onClick={() => aoMudar(opcao.valor)}
          >
            {opcao.rotulo}
          </button>
        ))}
      </div>
    </section>
  )
}

export function SeletorTipoVitoria({
  agari,
  aoMudar,
}: {
  agari: 'ron' | 'tsumo'
  aoMudar: (valor: 'ron' | 'tsumo') => void
}) {
  const { t } = useI18n()
  return (
    <section className="grupo-seletor-han-fu" aria-label={t('hanFu.winType')}>
      <span>{t('hanFu.winType')}</span>
      <div className="seletor-segmentado-han-fu">
        {(['ron', 'tsumo'] as const).map((tipo) => (
          <button
            key={tipo}
            type="button"
            className={agari === tipo ? 'ativo' : undefined}
            aria-pressed={agari === tipo}
            onClick={() => aoMudar(tipo)}
          >
            {tipo === 'ron' ? t('calculator.ron') : t('calculator.tsumo')}
          </button>
        ))}
      </div>
    </section>
  )
}

/** Celular deitado, dobrável aberto e tablet (a partir de 641px, fora do celular deitado). */
const CONSULTA_TABELA_TRANSPOSTA =
  '(orientation: landscape) and (min-width: 561px) and (max-width: 1000px) and (max-height: 500px), (min-width: 641px) and (min-height: 561px)'

export function TabelaReferenciaRapida({ referencia }: { referencia: ReferenciaRapidaHanFu }) {
  const { t } = useI18n()
  // Celular deitado e tablet: eixos trocados (Fu nas linhas, Han nas colunas).
  // As faixas espelham os @media de `.tabela-referencia-han-fu.transposta` em
  // han-fu.css. Os dados são os mesmos; só a renderização muda.
  const transposta = useMediaQuery(CONSULTA_TABELA_TRANSPOSTA)
  const fus = (referencia.linhas.find((linha) => linha.han === 2) ?? referencia.linhas[0])?.celulas.map(
    (celula) => celula.fu,
  ) ?? []

  return (
    <section className="referencia-han-fu" aria-labelledby="referencia-han-fu-titulo">
      {/* O retângulo inteiro abre o tutorial "Como contar Han e Fu". Sem o botão
          de ir para a tabela: ela está logo atrás, basta fechar o tutorial. */}
      <BotaoTutorialHanFu className="cabecalho-referencia-han-fu">
        <span className="titulos-referencia-han-fu">
          <strong id="referencia-han-fu-titulo">{t('hanFu.quickReference')}</strong>
          <small>{t('hanFu.quickReferenceHint')}</small>
        </span>
      </BotaoTutorialHanFu>
      <div className="conteudo-referencia-han-fu">
        <div
          className={`tabela-referencia-han-fu ${transposta ? 'transposta' : ''}`}
          role="table"
          aria-label={t('hanFu.quickReference')}
        >
          {transposta ? (
            <>
              <div className="linha-referencia-han-fu cabecalho" role="row">
                <span role="columnheader">{t('hanFu.referenceCornerTransposed')}</span>
                {referencia.linhas.map((linha) => (
                  <span key={linha.han} role="columnheader">
                    {rotularHan(linha.han, t)}
                  </span>
                ))}
              </div>
              {fus.map((fu) => (
                <div className="linha-referencia-han-fu" role="row" key={fu} data-fu={fu}>
                  <strong role="rowheader">{fu} Fu</strong>
                  {referencia.linhas.map((linha) => {
                    const celula = linha.celulas.find((item) => item.fu === fu)
                    return celula ? (
                      <CelulaReferencia key={`${linha.han}-${fu}`} celula={celula} />
                    ) : null
                  })}
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="linha-referencia-han-fu cabecalho" role="row">
                <span role="columnheader">{t('hanFu.referenceCorner')}</span>
                {fus.map((fu) => (
                  <span key={fu} role="columnheader">
                    {fu}
                  </span>
                ))}
              </div>
              {referencia.linhas.map((linha) => (
                <div
                  className="linha-referencia-han-fu"
                  role="row"
                  key={linha.han}
                  data-han={linha.han}
                >
                  <strong role="rowheader">{rotularHan(linha.han, t)}</strong>
                  {linha.celulas.map((celula) => (
                    <CelulaReferencia key={`${linha.han}-${celula.fu}`} celula={celula} />
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
        <section className="bloco-limites-han-fu" aria-label={t('hanFu.limitReference')}>
          <h4>{t('hanFu.limitReference')}</h4>
          <div className="limites-referencia-han-fu">
            {referencia.limites.map((limite) => (
              <LimiteReferencia
                key={limite.faixa}
                limite={limite}
                nome={rotularLimite(limite.han, t)}
              />
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}

function CelulaReferencia({ celula }: { celula: CelulaReferenciaHanFu }) {
  if (!celula.disponivel || !celula.pagamentos) {
    return (
      <span
        className="celula-referencia-vazia"
        role="cell"
        aria-label={`${celula.han} han ${celula.fu} fu indisponivel`}
      >
        –
      </span>
    )
  }

  return (
    <div
      className={`celula-referencia-han-fu ${celula.ativa ? 'ativo' : ''} ${
        celula.categoria !== 'normal' ? 'limite' : ''
      }`}
      role="cell"
      aria-label={`${celula.han} han ${celula.fu} fu`}
    >
      {/* No celular cada linha repete o Han: o título do grupo some ao rolar. */}
      <span className="eixo-celula-referencia">
        <small>{celula.han} Han</small>
        <span>{celula.fu} Fu</span>
      </span>
      <PagamentosReferencia pagamentos={celula.pagamentos} />
    </div>
  )
}

function LimiteReferencia({ limite, nome }: { limite: LimiteReferenciaHanFu; nome: string }) {
  return (
    <div className={limite.ativo ? 'ativo' : undefined}>
      <strong>{limite.faixa}</strong>
      <span>{nome}</span>
      <PagamentosReferencia pagamentos={limite.pagamentos} compacto />
    </div>
  )
}

function PagamentosReferencia({
  pagamentos,
  compacto = false,
}: {
  pagamentos: PagamentosReferenciaHanFu
  compacto?: boolean
}) {
  return (
    <dl className={`pagamentos-referencia-han-fu ${compacto ? 'compacto' : ''}`}>
      <div>
        <dt>Ron</dt>
        <dd>
          <span>
            <abbr title="Nao leste">子</abbr> {pagamentos.ronNaoLeste}
          </span>
          <span>
            <abbr title="Leste">東</abbr> {pagamentos.ronLeste}
          </span>
        </dd>
      </div>
      <div>
        <dt>Tsumo</dt>
        <dd>
          <span>
            <abbr title="Nao leste">子</abbr> {pagamentos.tsumoNaoLeste}
          </span>
          <span>
            <abbr title="Leste">東</abbr> {pagamentos.tsumoLeste}
          </span>
        </dd>
      </div>
    </dl>
  )
}

function rotularHan(
  han: number,
  traduzir: (chave: string, parametros?: Record<string, string | number>) => string,
): string {
  if (han >= 5) return traduzir('hanFu.fivePlusHan')
  return `${han} Han`
}

function rotularLimite(
  han: number,
  traduzir: (chave: string, parametros?: Record<string, string | number>) => string,
): string {
  if (han === 5) return traduzir('hanFu.limitMangan')
  if (han === 6) return traduzir('hanFu.limitHaneman')
  if (han === 8) return traduzir('hanFu.limitBaiman')
  if (han === 11) return traduzir('hanFu.limitSanbaiman')
  if (han === 13) return traduzir('hanFu.limitYakuman')
  if (han === 14) return traduzir('hanFu.limitDoubleYakuman')
  if (han === 15) return traduzir('hanFu.limitTripleYakuman')
  if (han === 16) return traduzir('hanFu.limitQuadrupleYakuman')
  if (han === 17) return traduzir('hanFu.limitQuintupleYakuman')
  return traduzir('hanFu.limitSextupleYakuman')
}
