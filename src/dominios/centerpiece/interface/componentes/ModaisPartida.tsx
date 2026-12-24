import { useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import AbasModal from '@/compartilhado/interface/componentes/modal/AbasModal'
import { ListaHistoricoAcoes } from './ModalHistoricoAcoes'
import type { EntradaHistorico } from '../../logica/historicoAcoes'
import {
  cadeirasDaPartida,
  jogadoresNaMesa,
  CHAVE_VENTO,
  diferencasDePontos,
  KANJI_VENTO,
  variacaoDoRyukyoku,
  podeDeclararRiichi,
  ventoDaCadeira,
  type Cadeira,
  type EventoPartida,
  type Partida,
  type TipoAbortivo,
} from '../../logica/partida'
import { candidatosNagashi, muroPermiteRiichi } from '../../logica/descartes'
import { pagamentosChombo } from '../../logica/aplicarChombo'
import MaoDoHistorico from './MaoDoHistorico'
import RioPedras from './RioPedras'

/** Nome de cada cadeira, resolvido pela tela a partir do cadastro. */
export type NomeDaCadeira = (cadeira: Cadeira) => string

function useFormato() {
  const { numero } = useI18n()
  return {
    numero,
    comSinal: (valor: number) => (valor > 0 ? `+${numero(valor)}` : numero(valor)),
  }
}

/** Confirmação no lugar de `window.confirm`. */
export function ModalConfirmacao({
  titulo,
  texto,
  rotuloConfirmar,
  perigo = false,
  aoConfirmar,
  aoFechar,
  children,
}: {
  titulo: string
  texto: string
  rotuloConfirmar: string
  perigo?: boolean
  aoConfirmar: () => void
  aoFechar: () => void
  children?: ReactNode
}) {
  const { t } = useI18n()
  return (
    <Modal
      titulo={titulo}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button
            type="button"
            className={`btn-primario${perigo ? ' ptd-btn-perigo' : ''}`}
            onClick={aoConfirmar}
          >
            {rotuloConfirmar}
          </button>
        </div>
      }
    >
      <p>{texto}</p>
      {children}
    </Modal>
  )
}

/** Quanto cada um recebe do chombo, antes de confirmar. */
export function ResumoChombo({
  partida,
  cadeira,
  nomeDe,
}: {
  partida: Partida
  cadeira: Cadeira
  nomeDe: NomeDaCadeira
}) {
  const { comSinal } = useFormato()
  const { chombo } = partida.config
  if (chombo.tipo === 'fixo') return null
  const variacao = pagamentosChombo(chombo.tipo, cadeira, partida.placar.cadeiraDealer)
  return (
    <ul className="ptd-linhas">
      {cadeirasDaPartida(partida).map((outra) => (
        <li key={outra}>
          <span>{nomeDe(outra)}</span>
          <strong className={variacao[outra] < 0 ? 'ptd-negativo' : 'ptd-positivo'}>
            {comSinal(variacao[outra])}
          </strong>
        </li>
      ))}
    </ul>
  )
}

export function MenuJogador({
  partida,
  cadeira,
  nome,
  podeReceberVez,
  aoEscolher,
  aoFechar,
}: {
  partida: Partida
  cadeira: Cadeira
  nome: string
  podeReceberVez: boolean
  aoEscolher: (
    acao: 'vez' | 'ron' | 'tsumo' | 'riichi' | 'chombo' | 'diferenca' | 'descartes' | 'furiten',
  ) => void
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const { numero } = useFormato()
  const vento = ventoDaCadeira(cadeira, partida.placar.cadeiraDealer, jogadoresNaMesa(partida))
  // MCR: sem Riichi, e o chombo é o Falso Hu.
  const chines = useModoJogoAtual() === 'mcr'
  const Acao = ({
    acao,
    icone,
    rotulo,
    perigo,
  }: {
    acao: Parameters<typeof aoEscolher>[0]
    icone: string
    rotulo: string
    perigo?: boolean
  }) => (
    <button
      type="button"
      className={`ptd-opcao${perigo ? ' ptd-opcao--perigo' : ''}`}
      onClick={() => aoEscolher(acao)}
    >
      <i className={`fas ${icone}`} aria-hidden="true" />
      {rotulo}
    </button>
  )

  return (
    <Modal
      titulo={`${KANJI_VENTO[vento]} ${nome}`}
      subtitulo={`${t(CHAVE_VENTO[vento])} · ${numero(partida.placar.pontos[cadeira])}`}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
    >
      <div className="ptd-lista-opcoes" role="group" aria-label={t('match.menu.actions')}>
        <Acao acao="descartes" icone="fa-layer-group" rotulo={t('match.menu.discards')} />
        {partida.config.checarFuriten && (
          <Acao acao="furiten" icone="fa-eye-slash" rotulo={t('match.menu.checkFuriten')} />
        )}
        <Acao acao="ron" icone="fa-trophy" rotulo={t('match.menu.ron')} />
        <Acao acao="tsumo" icone="fa-trophy" rotulo={t('match.menu.tsumo')} />
        {!chines &&
          podeDeclararRiichi(partida.placar, cadeira) &&
          muroPermiteRiichi(partida.registro?.lances ?? [], jogadoresNaMesa(partida)) && (
            <Acao acao="riichi" icone="fa-flag" rotulo={t('match.menu.riichi')} />
          )}
        <Acao acao="diferenca" icone="fa-scale-balanced" rotulo={t('match.menu.difference')} />
        <Acao
          acao="chombo"
          icone="fa-triangle-exclamation"
          rotulo={t(chines ? 'placar.mcr.falsoHu' : 'match.menu.chombo')}
          perigo
        />
        {/* Por último: passar a vez sem querer bagunça o timer e o muro. */}
        {podeReceberVez && (
          <Acao acao="vez" icone="fa-hand-point-right" rotulo={t('match.menu.hisTurn')} />
        )}
      </div>
    </Modal>
  )
}

export function ModalDiferenca({
  partida,
  cadeira,
  nomeDe,
  aoFechar,
}: {
  partida: Partida
  cadeira: Cadeira
  nomeDe: NomeDaCadeira
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const { numero } = useFormato()
  return (
    <Modal
      titulo={t('match.difference.title', { name: nomeDe(cadeira) })}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
    >
      <ul className="ptd-linhas">
        {diferencasDePontos(partida.placar, cadeira, cadeirasDaPartida(partida)).map(
          ({ cadeira: outra, diferenca }) => (
            <li key={outra}>
              <span>{nomeDe(outra)}</span>
              <strong className={diferenca < 0 ? 'ptd-negativo' : 'ptd-positivo'}>
                {diferenca < 0
                  ? t('match.difference.behind', { points: numero(-diferenca) })
                  : t('match.difference.ahead', { points: numero(diferenca) })}
              </strong>
            </li>
          ),
        )}
      </ul>
    </Modal>
  )
}

/** Ryukyoku (tenpai, Nagashi Mangan) e os empates abortivos que a config permite. */
export function ModalRyukyoku({
  partida,
  nomeDe,
  aoConfirmar,
  aoAbortivo,
  aoFechar,
}: {
  partida: Partida
  nomeDe: NomeDaCadeira
  aoConfirmar: (dados: { tenpai: Cadeira[]; nagashi: Cadeira[] }) => void
  aoAbortivo: (abortivo: TipoAbortivo) => void
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const { comSinal } = useFormato()
  const { placar, config } = partida
  // Quem declarou Riichi precisa estar tenpai: já vem marcado.
  const [tenpai, setTenpai] = useState<Cadeira[]>(placar.riichi)
  // Com os descartes anotados, quem cumpre o Nagashi Mangan já vem marcado.
  const [detectados] = useState<Cadeira[]>(() =>
    config.nagashiMangan ? candidatosNagashi(partida.registro?.lances ?? []) : [],
  )
  const [nagashi, setNagashi] = useState<Cadeira[]>(detectados)

  const alternar = (lista: Cadeira[], cadeira: Cadeira) =>
    lista.includes(cadeira) ? lista.filter((item) => item !== cadeira) : [...lista, cadeira]
  const variacao = variacaoDoRyukyoku(partida, tenpai, nagashi)

  // Sanma: não há quatro ventos, quatro Riichi nem ron triplo (Kyuushu kyuuhai fica).
  const sanma = partida.variante === 'sanma'
  const abortivos: TipoAbortivo[] = [
    ...(config.abortivos.kyuushuKyuuhai ? (['kyuushuKyuuhai'] as const) : []),
    ...(config.abortivos.quatroVentos && !sanma ? (['quatroVentos'] as const) : []),
    ...(config.abortivos.quatroKans ? (['quatroKans'] as const) : []),
    ...(config.abortivos.quatroRiichis && !sanma ? (['quatroRiichis'] as const) : []),
    ...(config.ronMultiplo === 'duploTriploAborta' && !sanma ? (['ronTriplo'] as const) : []),
  ]

  return (
    <Modal
      titulo={t('match.draw.title')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button
            type="button"
            className="btn-primario"
            onClick={() => aoConfirmar({ tenpai, nagashi })}
          >
            {t('match.draw.confirm')}
          </button>
        </div>
      }
    >
      <p className="ptd-rotulo">{t('match.draw.whoTenpai')}</p>
      <div className="ptd-lista-opcoes">
        {cadeirasDaPartida(partida).map((cadeira) => (
          <button
            key={cadeira}
            type="button"
            className={`ptd-opcao${tenpai.includes(cadeira) ? ' ptd-opcao--ativa' : ''}`}
            aria-pressed={tenpai.includes(cadeira)}
            onClick={() => setTenpai((lista) => alternar(lista, cadeira))}
          >
            <span aria-hidden="true">
              {KANJI_VENTO[ventoDaCadeira(cadeira, placar.cadeiraDealer, jogadoresNaMesa(partida))]}
            </span>
            <span className="ptd-opcao-nome">{nomeDe(cadeira)}</span>
            <span className="ptd-opcao-valor">{comSinal(variacao[cadeira])}</span>
          </button>
        ))}
      </div>

      {config.nagashiMangan && (
        <>
          <p className="ptd-rotulo">{t('match.draw.whoNagashi')}</p>
          {detectados.length > 0 && (
            <p className="ptd-apoio">{t('match.discards.nagashiDetected')}</p>
          )}
          <div className="ptd-lista-opcoes ptd-lista-opcoes--linha">
            {cadeirasDaPartida(partida).map((cadeira) => (
              <button
                key={cadeira}
                type="button"
                className={`ptd-opcao${nagashi.includes(cadeira) ? ' ptd-opcao--ativa' : ''}`}
                aria-pressed={nagashi.includes(cadeira)}
                onClick={() => setNagashi((lista) => alternar(lista, cadeira))}
              >
                <span className="ptd-opcao-nome">{nomeDe(cadeira)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {abortivos.length > 0 && (
        <>
          <p className="ptd-rotulo">{t('match.draw.abortive')}</p>
          <div className="ptd-lista-opcoes">
            {abortivos.map((abortivo) => (
              <button
                key={abortivo}
                type="button"
                className="ptd-opcao"
                onClick={() => aoAbortivo(abortivo)}
              >
                {t(`match.abortive.${abortivo}`)}
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  )
}

function rotuloEvento(
  evento: EventoPartida,
  t: (chave: string, parametros?: Record<string, string | number>) => string,
  chines = false,
) {
  // MCR: empate em vez de Ryukyoku, Falso Hu em vez de chombo e o fan da vitória.
  if (chines) {
    if (evento.tipo === 'ryukyoku') return t('placar.mcr.empate')
    if (evento.tipo === 'chombo') return t('placar.mcr.falsoHu')
    const fan = (evento.detalhe as { fan?: number } | undefined)?.fan
    if (fan) return `${t(`match.event.${evento.tipo}`)} · ${t('placar.mcr.qtdFan', { fan })}`
  }
  if (evento.tipo === 'abortivo' && evento.detalhe?.abortivo) {
    return t(`match.abortive.${evento.detalhe.abortivo}`)
  }
  return t(`match.event.${evento.tipo}`)
}

/** Histórico de mãos: rodada, tipo e variação de cada jogador. */
export function ListaMaos({ partida, nomeDe }: { partida: Partida; nomeDe: NomeDaCadeira }) {
  const { t } = useI18n()
  const { comSinal } = useFormato()
  const maos = partida.eventos.filter((evento) => evento.tipo !== 'riichi').reverse()
  const chines = useModoJogoAtual() === 'mcr'

  if (maos.length === 0) return <p className="ptd-vazio">{t('match.hands.empty')}</p>

  return (
    <ol className="ptd-maos">
      {maos.map((evento) => (
        <li key={evento.id} className="ptd-mao">
          <div className="ptd-mao-cabecalho">
            <strong>
              {KANJI_VENTO[evento.rodada.vento]}
              {evento.rodada.numero}
              {evento.rodada.honba > 0 ? ` · 本${evento.rodada.honba}` : ''}
            </strong>
            <span>{rotuloEvento(evento, t, chines)}</span>
          </div>
          <ul className="ptd-linhas">
            {cadeirasDaPartida(partida).map((cadeira) => (
              <li key={cadeira}>
                <span>{nomeDe(cadeira)}</span>
                <strong
                  className={
                    evento.variacao[cadeira] < 0
                      ? 'ptd-negativo'
                      : evento.variacao[cadeira] > 0
                        ? 'ptd-positivo'
                        : undefined
                  }
                >
                  {comSinal(evento.variacao[cadeira])}
                </strong>
              </li>
            ))}
          </ul>
          {evento.detalhe?.pao?.map(({ vencedor, responsavel }) => (
            <p key={vencedor} className="ptd-apoio">
              {t('match.win.pao.of', { name: nomeDe(responsavel) })}
            </p>
          ))}
          {evento.detalhe?.maosMontadas?.map(({ cadeira, montada }) => (
            <MaoDoHistorico
              key={cadeira}
              montada={montada}
              evento={evento}
              cadeira={cadeira}
              nomeDe={nomeDe}
              cadeiras={cadeirasDaPartida(partida)}
            />
          ))}
          {evento.lances && (
            <details className="dsc-historico">
              <summary>{t('match.discards.history')}</summary>
              {chines ? (
                <RioPedras lances={evento.lances ?? []} cadeira={0} nomeDe={nomeDe} geral />
              ) : (
                cadeirasDaPartida(partida).map((cadeira) => (
                  <div key={cadeira}>
                    <p className="ptd-rotulo">{nomeDe(cadeira)}</p>
                    <RioPedras lances={evento.lances ?? []} cadeira={cadeira} nomeDe={nomeDe} />
                  </div>
                ))
              )}
            </details>
          )}
        </li>
      ))}
    </ol>
  )
}

export function ModalMaos({
  partida,
  nomeDe,
  aoFechar,
  historico,
}: {
  partida: Partida
  nomeDe: NomeDaCadeira
  aoFechar: () => void
  /** Com o histórico de ações, a janela ganha as abas Mãos e Ações. */
  historico?: EntradaHistorico[]
}) {
  const { t } = useI18n()
  const [aba, setAba] = useState<'maos' | 'acoes'>('maos')
  return (
    <Modal
      titulo={historico ? t('match.history.open') : t('match.hands.title')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
    >
      {historico ? (
        <AbasModal
          abas={[
            { chave: 'maos', rotulo: t('match.hands.title') },
            { chave: 'acoes', rotulo: t('match.history.title') },
          ]}
          ativa={aba}
          aoEscolher={setAba}
          rotulo={t('match.history.open')}
        >
          {aba === 'maos' ? (
            <ListaMaos partida={partida} nomeDe={nomeDe} />
          ) : (
            <ListaHistoricoAcoes historico={historico} nomeDe={nomeDe} />
          )}
        </AbasModal>
      ) : (
        <ListaMaos partida={partida} nomeDe={nomeDe} />
      )}
    </Modal>
  )
}
