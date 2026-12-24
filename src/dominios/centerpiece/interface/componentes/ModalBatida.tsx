import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import AjudaCampo from '@/compartilhado/interface/componentes/AjudaCampo'
import {
  cadeirasDaPartida,
  jogadoresNaMesa,
  KANJI_VENTO,
  variacaoDoRon,
  variacaoDoTsumo,
  ventoDaCadeira,
  type Cadeira,
  type Partida,
} from '../../logica/partida'
import type { Pao } from '../../logica/pao'
import {
  dadosDoRon,
  dadosDoTsumo,
  MAXIMO_VENCEDORES,
  type EstadoBatida,
  type PassoBatida,
} from '../hooks/estadoBatida'
import type { NomeDaCadeira } from './ModaisPartida'
import '../config-mesa.css'

const FORMAS_DE_CALCULAR = [
  { calculadora: 'hanFu', icone: 'fa-calculator', rotulo: 'match.win.byHanFu', dica: 'match.win.byHanFuHelp' },
  { calculadora: 'pedras', icone: 'fa-hand', rotulo: 'match.win.byTiles', dica: 'match.win.byTilesHelp' },
  { calculadora: 'notacao', icone: 'fa-keyboard', rotulo: 'match.win.byNotation', dica: 'match.win.byNotationHelp' },
] as const

/** Yakuman: quem deu a última trinca responde pelo pagamento (pao). */
function CamposPao({
  vencedor,
  yakuman,
  opcoes,
  nomeDe,
  pao,
  aoMudar,
}: {
  vencedor?: string
  yakuman: number
  opcoes: readonly Cadeira[]
  nomeDe: NomeDaCadeira
  pao?: Pao
  aoMudar: (pao: Pao | undefined) => void
}) {
  const { t } = useI18n()
  if (yakuman < 1) return null
  const rotulo = t('match.win.pao.label')
  return (
    <>
      <p className="pao-rotulo">
        <span>{vencedor ? `${rotulo} · ${vencedor}` : rotulo}</span>
        <AjudaCampo rotulo={rotulo}>
          <p>{t('match.win.pao.help')}</p>
          <p>{t('match.win.pao.helpPayment')}</p>
          <p>{t('match.win.pao.helpRules')}</p>
        </AjudaCampo>
      </p>
      <div
        className={`pao-opcoes${opcoes.length > 2 ? ' pao-opcoes--pares' : ''}`}
        role="group"
        aria-label={vencedor ? `${rotulo}, ${vencedor}` : rotulo}
      >
        {[undefined, ...opcoes].map((cadeira) => (
          <button
            key={cadeira ?? 'ninguem'}
            type="button"
            className={`ptd-segmento${pao?.responsavel === cadeira ? ' ptd-segmento--ativo' : ''}`}
            aria-pressed={pao?.responsavel === cadeira}
            onClick={() =>
              aoMudar(cadeira === undefined ? undefined : { responsavel: cadeira, yakuman: pao?.yakuman ?? 1 })
            }
          >
            {cadeira === undefined ? t('match.win.pao.nobody') : nomeDe(cadeira)}
          </button>
        ))}
      </div>
      {pao && yakuman > 1 && (
        <>
          <p className="pao-rotulo">{t('match.win.pao.count')}</p>
          <div className="pao-opcoes" role="group" aria-label={t('match.win.pao.count')}>
            {Array.from({ length: yakuman }, (_, indice) => indice + 1).map((quantos) => (
              <button
                key={quantos}
                type="button"
                className={`ptd-segmento${pao.yakuman === quantos ? ' ptd-segmento--ativo' : ''}`}
                aria-pressed={pao.yakuman === quantos}
                onClick={() => aoMudar({ ...pao, yakuman: quantos })}
              >
                {quantos}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}

/** Registro de batida em etapas, com indicador 1/4. */
export default function ModalBatida({
  partida,
  batida,
  nomeDe,
  aoMudar,
  aoAplicar,
  aoFechar,
}: {
  partida: Partida
  batida: EstadoBatida
  nomeDe: NomeDaCadeira
  aoMudar: (proxima: EstadoBatida) => void
  aoAplicar: () => void
  aoFechar: () => void
}) {
  const { t, numero } = useI18n()
  const { placar, config } = partida
  const { tipo, passo, vencedorAtual, pagador, vencedores } = batida

  const etapas: PassoBatida[] = batida.atalhoTsumo
    ? ['calculo', 'confirmacao']
    : tipo === 'ron'
      ? ['tipo', 'vencedor', 'pagador', 'calculo', 'confirmacao']
      : ['tipo', 'vencedor', 'calculo', 'confirmacao']
  const indice = etapas.indexOf(passo)

  const voltar = () => {
    // Vencedor extra: volta para a confirmação, com quem já foi calculado.
    if (vencedores.length > 0 && passo !== 'confirmacao') {
      aoMudar({ ...batida, passo: 'confirmacao', vencedorAtual: null })
    } else if (passo === 'confirmacao') {
      aoMudar({ ...batida, passo: 'calculo', vencedorAtual: vencedores[0].cadeira, vencedores: [] })
    } else if (indice > 0) {
      aoMudar({ ...batida, passo: etapas[indice - 1] })
    } else {
      aoFechar()
    }
  }

  const Jogador = ({
    cadeira,
    ativo,
    bloqueado,
    aoTocar,
  }: {
    cadeira: Cadeira
    ativo: boolean
    bloqueado?: boolean
    aoTocar: () => void
  }) => (
    <button
      type="button"
      className={`ptd-opcao${ativo ? ' ptd-opcao--ativa' : ''}`}
      aria-pressed={ativo}
      disabled={bloqueado}
      onClick={aoTocar}
    >
      <span aria-hidden="true">{KANJI_VENTO[ventoDaCadeira(cadeira, placar.cadeiraDealer, jogadoresNaMesa(partida))]}</span>
      <span className="ptd-opcao-nome">{nomeDe(cadeira)}</span>
      <span className="ptd-opcao-valor">{numero(placar.pontos[cadeira])}</span>
    </button>
  )

  const jaVenceu = (cadeira: Cadeira) => vencedores.some((item) => item.cadeira === cadeira)
  const podeAdicionar =
    tipo === 'ron' &&
    vencedores.length < MAXIMO_VENCEDORES[config.ronMultiplo] &&
    vencedores.length < 3

  // A mesma conta do registro: o que aparece aqui é o que vai para o placar.
  const vitorias = vencedores.map((item) => ({
    ...item,
    variacao:
      tipo === 'ron' && pagador !== null
        ? variacaoDoRon(partida, pagador, dadosDoRon(item))
        : variacaoDoTsumo(partida, dadosDoTsumo(item)),
  }))
  const pagantes = cadeirasDaPartida(partida).flatMap((cadeira) => {
    const pago = vitorias.reduce((soma, { variacao }) => soma + Math.max(0, -variacao[cadeira]), 0)
    return pago > 0 ? [{ cadeira, pago }] : []
  })
  const mudarPao = (vencedor: Cadeira, pao: Pao | undefined) =>
    aoMudar({
      ...batida,
      vencedores: vencedores.map((item) => (item.cadeira === vencedor ? { ...item, pao } : item)),
    })

  const proximoHabilitado =
    passo === 'tipo' ||
    (passo === 'vencedor' && vencedorAtual !== null) ||
    (passo === 'pagador' && pagador !== null)
  const proximo = () => {
    if (passo === 'vencedor' && vencedores.length > 0) {
      aoMudar({ ...batida, passo: 'calculo' })
    } else {
      aoMudar({ ...batida, passo: etapas[indice + 1] })
    }
  }

  return (
    <Modal
      titulo={
        batida.atalhoTsumo && vencedorAtual !== null
          ? t('match.win.tsumoOf', { name: nomeDe(vencedorAtual) })
          : t('match.win.title')
      }
      subtitulo={t('match.win.step', { current: indice + 1, total: etapas.length })}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={voltar}>
            {t('actions.back')}
          </button>
          {passo === 'confirmacao' ? (
            <button type="button" className="btn-primario" onClick={aoAplicar}>
              {t('match.win.apply')}
            </button>
          ) : (
            passo !== 'calculo' && (
              <button
                type="button"
                className="btn-primario"
                disabled={!proximoHabilitado}
                onClick={proximo}
              >
                {t('match.win.next')}
              </button>
            )
          )}
        </div>
      }
    >
      {passo === 'tipo' && (
        <>
          <p className="ptd-rotulo">{t('match.win.type')}</p>
          <div className="ptd-segmentos">
            {(['ron', 'tsumo'] as const).map((opcao) => (
              <button
                key={opcao}
                type="button"
                className={`ptd-segmento${tipo === opcao ? ' ptd-segmento--ativo' : ''}`}
                aria-pressed={tipo === opcao}
                onClick={() => aoMudar({ ...batida, tipo: opcao })}
              >
                {t(`calculator.${opcao}`)}
              </button>
            ))}
          </div>
        </>
      )}

      {passo === 'vencedor' && (
        <>
          <p className="ptd-rotulo">{t('match.win.winner')}</p>
          <div className="ptd-lista-opcoes">
            {cadeirasDaPartida(partida).map((cadeira) => (
              <Jogador
                key={cadeira}
                cadeira={cadeira}
                ativo={vencedorAtual === cadeira}
                bloqueado={cadeira === pagador || jaVenceu(cadeira)}
                aoTocar={() => aoMudar({ ...batida, vencedorAtual: cadeira })}
              />
            ))}
          </div>
        </>
      )}

      {passo === 'pagador' && (
        <>
          <p className="ptd-rotulo">{t('match.win.payer')}</p>
          <div className="ptd-lista-opcoes">
            {cadeirasDaPartida(partida).filter((cadeira) => cadeira !== vencedorAtual).map((cadeira) => (
              <Jogador
                key={cadeira}
                cadeira={cadeira}
                ativo={pagador === cadeira}
                aoTocar={() => aoMudar({ ...batida, pagador: cadeira })}
              />
            ))}
          </div>
        </>
      )}

      {passo === 'calculo' && (
        <>
          <p className="ptd-rotulo">
            {t('match.win.howToScore', { name: vencedorAtual !== null ? nomeDe(vencedorAtual) : '' })}
          </p>
          <div className="ptd-lista-opcoes">
            {FORMAS_DE_CALCULAR.map((forma) => (
              <button
                key={forma.calculadora}
                type="button"
                className="ptd-opcao"
                onClick={() => aoMudar({ ...batida, calculadora: forma.calculadora })}
              >
                <i className={`fas ${forma.icone} ptd-opcao-icone`} aria-hidden="true" />
                <span className="ptd-opcao-nome">
                  {t(forma.rotulo)}
                  <small className="ptd-opcao-dica">{t(forma.dica)}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {passo === 'confirmacao' && (
        <>
          <p className="ptd-rotulo">{t(`calculator.${tipo}`)}</p>
          <ul className="ptd-linhas">
            {vitorias.map((item) => (
              <li key={item.cadeira}>
                <span>
                  {nomeDe(item.cadeira)}
                  {item.resultado.yakuman
                    ? ` · ${t('hanFu.limitYakumanTimes', { count: item.resultado.yakuman })}`
                    : item.resultado.han != null && item.resultado.fu != null
                      ? ` · ${t('calculator.hanFuSummary', { han: item.resultado.han, fu: item.resultado.fu })}`
                      : ''}
                </span>
                <strong className="ptd-positivo">+{numero(item.variacao[item.cadeira])}</strong>
              </li>
            ))}
            {pagantes.map(({ cadeira, pago }) => (
              <li key={`pagante-${cadeira}`}>
                <span>
                  {t('match.win.paidBy')} · {nomeDe(cadeira)}
                </span>
                <strong className="ptd-negativo">−{numero(pago)}</strong>
              </li>
            ))}
            {placar.palitos > 0 && (
              <li>
                <span>{t('match.win.sticks')}</span>
                <strong>+{numero(placar.palitos * 1000)}</strong>
              </li>
            )}
          </ul>
          {vencedores.map((item) => (
            <CamposPao
              key={item.cadeira}
              // Com mais de um vencedor, diz de quem é a mão.
              vencedor={vencedores.length > 1 ? nomeDe(item.cadeira) : undefined}
              yakuman={item.resultado.yakuman ?? 0}
              opcoes={cadeirasDaPartida(partida).filter(
                (cadeira) => cadeira !== item.cadeira && cadeira !== pagador,
              )}
              nomeDe={nomeDe}
              pao={item.pao}
              aoMudar={(pao) => mudarPao(item.cadeira, pao)}
            />
          ))}
          {podeAdicionar && (
            <button
              type="button"
              className="btn-contorno ptd-btn-largo"
              onClick={() => aoMudar({ ...batida, passo: 'vencedor', vencedorAtual: null })}
            >
              <i className="fas fa-plus" aria-hidden="true" />
              {t('match.win.addWinner')}
            </button>
          )}
        </>
      )}
    </Modal>
  )
}
