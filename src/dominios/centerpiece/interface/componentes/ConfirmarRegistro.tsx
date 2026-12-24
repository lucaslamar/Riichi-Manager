import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import type { MudancaRanking } from '../../logica/ranking'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import type { Penalidade } from '../../logica/penalidades'
import { useTextoPenalidades } from '../hooks/useTextoPenalidades'
import { acertoDoResultado } from '@/dominios/apostas/logica/acerto'
import { formatarDinheiro, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import { TransferenciasAcerto } from './AcertoContas'

/**
 * Confirmação do Registrar partida finalizada: uma linha por jogador com a
 * colocação, os pontos da mesa e, para quem está no cadastro, como fica no
 * ranking (o geral ou, no torneio, o do torneio): posição e total, antes → depois.
 */
export default function ConfirmarRegistro({
  resultado,
  penalidades,
  nomeDe,
  mudancas,
  semUma = false,
  comPontos = false,
  tituloRanking = 'match.manual.rankingTitle',
  aviso,
  apostas,
  aoConfirmar,
  aoFechar,
}: {
  resultado: readonly ResultadoFinal[]
  penalidades?: readonly Penalidade[]
  nomeDe: (cadeira: Cadeira) => string
  /** No ranking geral, convidados (fora do cadastro) não têm linha aqui. */
  mudancas: readonly MudancaRanking[]
  /** MCR: o total já é o ponto da mesa, sem uma nem oka. */
  semUma?: boolean
  /** Torneio MCR: os pontos da partida, ao lado dos pontos de mesa. */
  comPontos?: boolean
  /** Chave do texto que diz qual ranking é. */
  tituloRanking?: string
  /** No lugar do ranking, quando a partida não conta nele (Sanma). */
  aviso?: string
  /** Aposta ligada: o acerto de contas aparece embaixo, antes de registrar. */
  apostas?: ConfigApostas
  aoConfirmar: () => void
  aoFechar: () => void
}) {
  const { t, numero, idioma } = useI18n()
  const textoPenalidades = useTextoPenalidades()
  const comSinal = (valor: number) => `${valor > 0 ? '+' : ''}${numero(valor)}`
  const lugar = (posicao: number) => t('match.result.place', { place: posicao })
  const linhas = [...resultado].sort((uma, outra) => uma.colocacao - outra.colocacao)
  // Sem oka na partida, a coluna Oka (sempre 0) não aparece.
  const comOka = linhas.some((linha) => linha.oka !== 0)
  // Com aposta, o saldo de cada um fica na linha dele, embaixo do resultado.
  const saldos = apostas ? acertoDoResultado(resultado, apostas).linhas : []
  const saldoDe = (cadeira: Cadeira) => saldos.find((linha) => linha.id === String(cadeira))?.centavos

  // Return aciona o botão principal, como num diálogo do macOS. Com o foco num botão
  // (chegou pelo Tab), o Enter fica com ele: Cancelar continua cancelando.
  const confirmar = useRef(aoConfirmar)
  confirmar.current = aoConfirmar
  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Enter' || evento.repeat || evento.defaultPrevented) return
      if (evento.target instanceof Element && evento.target.closest('button, a, input, textarea, select')) return
      evento.preventDefault()
      confirmar.current()
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [])

  return (
    <Modal
      titulo={t('match.manual.confirmTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="fin-confirmar"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primario" onClick={aoConfirmar}>
            {t('match.manual.confirm')}
          </button>
        </div>
      }
    >
      <ol className="fin-mudancas">
        {linhas.map((linha) => {
          const mudanca = mudancas.find((item) => item.jogadorId === linha.jogadorId)
          const antes = mudanca?.antes ?? null
          const depois = mudanca?.depois
          const sentido =
            !depois || !antes || depois.posicao === antes.posicao ? 0 : depois.posicao < antes.posicao ? 1 : -1
          return (
            <li key={linha.cadeira}>
              <span className="ptd-resultado-lugar">{lugar(linha.colocacao)}</span>
              <div className="ptd-resultado-dados">
                <strong className="fin-mudanca-nome">
                  {nomeDe(linha.cadeira)}
                  {linha.saiu && (
                    <>
                      {' '}
                      <small className="fin-selo-wo">{t('match.leftGame.tag')}</small>
                    </>
                  )}
                </strong>
                {/* No W.O. a multa já traz a penalidade da saída: uma linha só. */}
                {linha.multa > 0 && (
                  <span className="ptd-apoio">
                    {[
                      t('match.result.penalty', { points: numero(linha.multa) }),
                      textoPenalidades(penalidades, linha.cadeira),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
                {/* Pontos, uma e oka em colunas pequenas, com o título em cima. */}
                {(!semUma || comPontos) && (
                  <dl className="fin-detalhes">
                    <div>
                      <dt>{t('match.cards.points')}</dt>
                      <dd>{numero(linha.pontosBrutos)}</dd>
                    </div>
                    {!semUma && (
                      <div>
                        <dt>{t('tableConfig.umaLabel')}</dt>
                        <dd>{comSinal(linha.uma)}</dd>
                      </div>
                    )}
                    {comOka && (
                      <div>
                        <dt>{t('tableConfig.okaLabel')}</dt>
                        <dd>{comSinal(linha.oka)}</dd>
                      </div>
                    )}
                  </dl>
                )}
                {!!linha.atraso && (
                  <span className="ptd-apoio">{t('tournament.wo.lateBy', { minutes: linha.atraso })}</span>
                )}
                {depois && (
                  // Posição e total antes → depois.
                  <span className="fin-mudanca-ranking">
                    <i className="fas fa-ranking-star" aria-hidden="true" />
                    <span className="sr-only">{t(tituloRanking)}: </span>
                    {antes ? lugar(antes.posicao) : t('match.manual.firstGame')}
                    <i className="fas fa-arrow-right fin-seta" aria-hidden="true" />
                    <strong>{lugar(depois.posicao)}</strong>
                    {sentido !== 0 && (
                      <i
                        className={`fas ${sentido > 0 ? 'fa-caret-up ptd-positivo' : 'fa-caret-down ptd-negativo'}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="fin-mudanca-total">
                      {antes ? comSinal(antes.total) : '0'}
                      <i className="fas fa-arrow-right fin-seta" aria-hidden="true" />
                      <strong className={depois.total < 0 ? 'ptd-negativo' : 'ptd-positivo'}>
                        {comSinal(depois.total)}
                      </strong>
                    </span>
                  </span>
                )}
              </div>
              {apostas ? (
                <span className="fin-final">
                  <strong className={linha.final < 0 ? 'ptd-negativo' : 'ptd-positivo'}>{comSinal(linha.final)}</strong>
                  <span className={`fin-dinheiro ${(saldoDe(linha.cadeira) ?? 0) < 0 ? 'ptd-negativo' : 'ptd-positivo'}`}>
                    <span className="sr-only">{t('bets.title')}: </span>
                    {`${(saldoDe(linha.cadeira) ?? 0) > 0 ? '+' : ''}${formatarDinheiro(saldoDe(linha.cadeira) ?? 0, idioma)}`}
                  </span>
                </span>
              ) : (
                <strong className={linha.final < 0 ? 'ptd-negativo' : 'ptd-positivo'}>{comSinal(linha.final)}</strong>
              )}
            </li>
          )
        })}
      </ol>
      {mudancas.length > 0 && <p className="cfg-ajuda fin-legenda">{t(tituloRanking)}</p>}
      {aviso && <p className="cfg-ajuda fin-legenda">{aviso}</p>}
      {apostas && (
        <div className="ptd-planilha">
          <TransferenciasAcerto linhas={resultado} apostas={apostas} nomeDe={nomeDe} />
        </div>
      )}
    </Modal>
  )
}
