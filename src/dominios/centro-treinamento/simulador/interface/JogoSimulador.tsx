import { useMemo, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { codigoPedra } from '@/dominios/analisador-descarte/logica/pedras'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { ModalAnalisarMao } from '../../interface/ModalAnalisarMao'
import { RespostaShanten } from '../../interface/RespostaShanten'
import {
  batidaDoTsumo,
  comecarJogo,
  descartar,
  limiteDeCompras,
  maoCompleta,
  maoEmMpsz,
  melhoresDescartes,
  opcoesDoTurno,
  type EstadoSimulador,
} from '../logica/jogo'
import type { Mesa } from '../logica/muralha'
import {
  eventoDoSimulador,
  OPCOES_SHANTEN,
  resumoDaMao,
  XP_SIMULADOR,
  xpDoDescarte,
} from '../logica/resumo'
import { registrarMaoSimulador } from '../persistencia/simuladorLocal'
import { CartaoJogada } from './CartaoJogada'
import { ModalPontuacaoTsumo } from './ModalPontuacaoTsumo'
import { PerguntaShantenInicial } from './PerguntaShanten'
import {
  tituloDoShanten,
  useResponderShanten,
  useRotuloShanten,
  type ShantenRespondido,
} from './respostaShanten'
import { ResumoMao } from './ResumoMao'
import type { OpcoesSimulador } from './TelaSimulador'

type Aba = 'historico' | 'descartes'

/** Uma pedra no contexto da mão: o rótulo e a pedra pequena. */
function ItemContexto({ rotulo, pedra }: { rotulo: string; pedra: number }) {
  const codigo = codigoPedra(pedra)
  return (
    <li aria-label={`${rotulo}: ${nomePedraAcessivel(codigo)}`}>
      <span aria-hidden="true">{rotulo}</span>
      <span aria-hidden="true" className="sim-contexto-pedra">
        <PedraYaku pedra={codigo} />
      </span>
    </li>
  )
}

/**
 * Uma mão do Simulador: a mão em ordem com a comprada à direita, tocar escolhe e
 * tocar de novo (ou Descartar) descarta. Cada descarte ganha a sua cor no
 * histórico, o mais novo em cima, ao lado dos descartes no tablet. Antes do
 * primeiro descarte, a pergunta do shanten. No fim, o resumo da mão.
 * XP e números do Perfil só na mão "oficial": sem dicas, sem repetir a mão e sem rever.
 */
export function JogoSimulador({
  mesa,
  semente,
  codigo,
  opcoes,
  oficialAoComecar,
  aoNovaMao,
  aoJogarDeNovo,
  aoCarregar,
}: {
  mesa: Mesa
  semente: string
  codigo: string
  opcoes: OpcoesSimulador
  oficialAoComecar: boolean
  aoNovaMao: () => void
  aoJogarDeNovo: () => void
  aoCarregar: () => void
}) {
  const { t, numero } = useI18n()
  // Cada estado depois de um descarte: o Desfazer volta um.
  const [estados, setEstados] = useState<EstadoSimulador[]>(() => [comecarJogo(mesa)])
  const estado = estados[estados.length - 1]
  const [selecionada, setSelecionada] = useState<number | null>(null)
  const [aba, setAba] = useState<Aba>('historico')
  const [analisando, setAnalisando] = useState(false)
  const [vendoPontos, setVendoPontos] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [oficial, setOficial] = useState(oficialAoComecar)
  const [xp, setXp] = useState(0)
  // A mão que já veio pronta (14 pedras completas) não tem pergunta.
  const [shantenInicial, setShantenInicial] = useState<ShantenRespondido | null>(null)
  const [jogando, setJogando] = useState(() => estados[0].fim !== null)
  // Com "Perguntar shanten a cada turno": a resposta de cada turno, pelo número de descartes feitos.
  const [respostasTurno, setRespostasTurno] = useState<Record<number, ShantenRespondido>>({})
  const responderShanten = useResponderShanten(semente, oficial)
  const rotuloShanten = useRotuloShanten()
  // Pergunta do turno numa linha: Tenpai, 1, 2, 3, 4 e 5+ (o leitor de tela ouve o nome inteiro).
  const ultimaOpcao = OPCOES_SHANTEN[OPCOES_SHANTEN.length - 1]
  const rotuloCurto = (shanten: number) =>
    shanten === 0 ? rotuloShanten(0) : shanten === ultimaOpcao ? `${numero(shanten)}+` : numero(shanten)

  const mao14 = maoCompleta(estado)
  const melhores = useMemo(
    () =>
      opcoes.dicas && !estado.fim
        ? melhoresDescartes(opcoesDoTurno(maoCompleta(estado), estado.descartes, mesa.indicador))
        : [],
    [opcoes.dicas, estado, mesa.indicador],
  )
  const batida = useMemo(() => batidaDoTsumo(estado, mesa), [estado, mesa])
  const pedras = [
    ...estado.mao.map((pedra) => ({ pedra, comprada: false })),
    ...(estado.compra === null ? [] : [{ pedra: estado.compra, comprada: true }]),
  ]
  const limite = limiteDeCompras(opcoes.duracao, mesa)
  const turno = Math.min(estado.jogadas.length + 1, limite)

  const respostaDoTurno = respostasTurno[estado.jogadas.length]
  const perguntarAgora = opcoes.perguntarTurno && !estado.fim && !respostaDoTurno

  const descartarPedra = (pedra: number) => {
    const depois = descartar(estado, mesa, opcoes.duracao, pedra)
    setEstados([...estados, depois])
    setSelecionada(null)
    setAviso(null)
    if (!oficial) return
    const eventos = xpDoDescarte(estado, depois).map(({ chave, xp: valor }) =>
      eventoDoSimulador(semente, chave, valor),
    )
    const ganho = eventos.length > 0 ? ganharXp(eventos) : 0
    setXp(xp + ganho)
    const { precisao } = resumoDaMao(depois)
    if (depois.fim && precisao !== null) registrarMaoSimulador(precisao, depois.fim !== 'noten')
  }
  const responderTurno = (resposta: number) => {
    const dada = responderShanten(
      mao14,
      resposta,
      `t${estado.jogadas.length + 1}-shanten`,
      XP_SIMULADOR.shantenTurno,
    )
    setRespostasTurno({ ...respostasTurno, [estado.jogadas.length]: dada })
    setXp(xp + dada.xp)
  }
  const rever = (posicao: number) => {
    setEstados(estados.slice(0, posicao + 1))
    setOficial(false)
    setSelecionada(null)
  }
  const tocar = (indice: number) => {
    if (estado.fim || perguntarAgora) return
    if (selecionada === indice) descartarPedra(pedras[indice].pedra)
    else setSelecionada(indice)
  }
  const copiar = async () => {
    const mao = maoEmMpsz(mao14)
    try {
      await navigator.clipboard.writeText(mao)
      setAviso(t('training.simulator.copied', { hand: mao }))
    } catch {
      setAviso(t('training.simulator.copyFailed', { hand: mao }))
    }
  }

  const status = (
    <p className="sim-status" role="status">
      <span>
        {opcoes.duracao === 'real'
          ? t('training.simulator.turn', { n: numero(turno), total: numero(limite) })
          : t('training.simulator.turnFree', { n: numero(turno) })}
      </span>
      <span
        aria-label={t('training.simulator.wall', {
          n: numero(mesa.muralha.length - estado.proxima),
        })}
      >
        <i className="fas fa-layer-group" aria-hidden="true" />{' '}
        <span aria-hidden="true">{numero(mesa.muralha.length - estado.proxima)}</span>
      </span>
    </p>
  )
  const contexto = (
    <ul className="treino-contexto sim-contexto">
      <ItemContexto
        rotulo={t('training.simulator.round')}
        pedra={Number(mesa.ventoRodada[0]) + 26}
      />
      <ItemContexto
        rotulo={t('training.simulator.seat')}
        pedra={Number(mesa.ventoAssento[0]) + 26}
      />
      <ItemContexto rotulo={t('training.simulator.dora')} pedra={mesa.indicador} />
    </ul>
  )

  if (!jogando) {
    return (
      <>
        {contexto}
        <PerguntaShantenInicial
          mao={mesa.mao}
          indicador={mesa.indicador}
          semente={semente}
          oficial={oficial}
          aoComecar={(resposta) => {
            setShantenInicial(resposta)
            setXp(xp + resposta.xp)
            setJogando(true)
          }}
        />
      </>
    )
  }

  return (
    <>
      {status}
      {contexto}
      {opcoes.perguntarTurno && respostaDoTurno && !estado.fim && (
        <p
          className={`sim-resposta-turno ${respostaDoTurno.acertou ? 'certa' : 'errada'}`}
          role="status"
        >
          <span aria-hidden="true">{respostaDoTurno.acertou ? '✓' : '✕'}</span>{' '}
          {tituloDoShanten(t, respostaDoTurno)}
          {respostaDoTurno.xp > 0 && ` · ${t('training.feedback.xp', { n: respostaDoTurno.xp })}`}
        </p>
      )}

      <div className="sim-mao" role="group" aria-label={t('training.simulator.handLabel')}>
        {pedras.map(({ pedra, comprada }, indice) => {
          const codigo = codigoPedra(pedra)
          const classes = [
            'treino-pedra-descarte',
            'sim-pedra',
            comprada ? 'sim-comprada' : '',
            selecionada === indice ? 'selecionada' : '',
            melhores.includes(codigo) ? 'melhor' : '',
          ]
          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: a posição é a da mão em ordem
              key={indice}
              type="button"
              className={classes.join(' ')}
              disabled={estado.fim !== null || perguntarAgora}
              aria-pressed={selecionada === indice}
              aria-label={`${nomePedraAcessivel(codigo)}${comprada ? `, ${t('training.simulator.drawn')}` : ''}`}
              onClick={() => tocar(indice)}
            >
              <PedraYaku pedra={codigo} />
            </button>
          )
        })}
      </div>

      {estado.fim ? (
        <ResumoMao
          estado={estado}
          oficial={oficial}
          xp={xp}
          shantenInicial={shantenInicial ? shantenInicial.acertou : null}
          codigo={codigo}
          temPontuacao={batida !== null}
          aoVerPontos={() => setVendoPontos(true)}
          aoRever={rever}
          aoJogarDeNovo={aoJogarDeNovo}
        />
      ) : perguntarAgora ? (
        // A pergunta do turno fica embaixo da mão, no lugar do Descartar, com as
        // 6 opções numa linha (pedido do usuário em 18/12/2026).
        <div className="sim-pergunta-turno">
          <p className="treino-enunciado">{t('training.simulator.shanten.turnQuestion')}</p>
          <RespostaShanten
            resposta={null}
            certa={-1}
            aoResponder={responderTurno}
            opcoes={OPCOES_SHANTEN}
            rotulo={rotuloCurto}
            rotuloAcessivel={rotuloShanten}
          />
        </div>
      ) : (
        <button
          type="button"
          className="treino-botao-principal sim-descartar"
          disabled={selecionada === null || perguntarAgora}
          onClick={() => selecionada !== null && descartarPedra(pedras[selecionada].pedra)}
        >
          {selecionada === null
            ? t('training.simulator.discard')
            : t('training.simulator.discardTile', {
                tile: nomePedraAcessivel(codigoPedra(pedras[selecionada].pedra)),
              })}
        </button>
      )}

      <div className="sim-ferramentas" role="toolbar" aria-label={t('training.simulator.toolbar')}>
        <button type="button" className="btn-contorno" onClick={aoNovaMao}>
          <i className="fas fa-shuffle" aria-hidden="true" /> {t('training.simulator.newHand')}
        </button>
        <button type="button" className="btn-contorno" onClick={copiar}>
          <i className="fas fa-copy" aria-hidden="true" /> {t('training.simulator.copy')}
        </button>
        <button type="button" className="btn-contorno" onClick={aoCarregar}>
          <i className="fas fa-keyboard" aria-hidden="true" /> {t('training.simulator.loadHand')}
        </button>
        {opcoes.dicas && (
          <button
            type="button"
            className="btn-contorno"
            disabled={estados.length === 1}
            onClick={() => {
              setEstados(estados.slice(0, -1))
              setSelecionada(null)
            }}
          >
            <i className="fas fa-rotate-left" aria-hidden="true" /> {t('training.simulator.undo')}
          </button>
        )}
        <button
          type="button"
          className="btn-contorno"
          disabled={mao14.length !== 14}
          onClick={() => setAnalisando(true)}
        >
          <i className="fas fa-magnifying-glass-chart" aria-hidden="true" />{' '}
          {t('training.simulator.analyze')}
        </button>
      </div>
      <p className="sim-aviso" role="status">
        {aviso}
      </p>

      <div className="sim-abas" role="tablist" aria-label={t('training.simulator.tabs')}>
        {(['historico', 'descartes'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`sim-aba-${id}`}
            aria-selected={aba === id}
            aria-controls={`sim-painel-${id}`}
            className={aba === id ? 'ativa' : ''}
            onClick={() => setAba(id)}
          >
            {t(`training.simulator.${id === 'historico' ? 'history' : 'discards'}`)}
          </button>
        ))}
      </div>
      <div className="sim-paineis">
        <section
          id="sim-painel-historico"
          role="tabpanel"
          aria-labelledby="sim-aba-historico"
          className={`sim-painel ${aba === 'historico' ? 'ativo' : ''}`}
        >
          <h3 className="sim-painel-titulo">{t('training.simulator.history')}</h3>
          {estado.jogadas.length === 0 ? (
            <p className="treino-dica">{t('training.simulator.emptyHistory')}</p>
          ) : (
            <ol className="sim-historico" reversed>
              {estado.jogadas
                .map((jogada, indice) => (
                  <CartaoJogada key={indice} jogada={jogada} numero={indice + 1} />
                ))
                .reverse()}
            </ol>
          )}
        </section>
        <section
          id="sim-painel-descartes"
          role="tabpanel"
          aria-labelledby="sim-aba-descartes"
          className={`sim-painel ${aba === 'descartes' ? 'ativo' : ''}`}
        >
          <h3 className="sim-painel-titulo">{t('training.simulator.discards')}</h3>
          {estado.descartes.length === 0 ? (
            <p className="treino-dica">{t('training.simulator.emptyDiscards')}</p>
          ) : (
            <ol className="sim-rio">
              {estado.jogadas.map((jogada, indice) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: os descartes só crescem
                <li
                  key={indice}
                  className={jogada.cor}
                  aria-label={nomePedraAcessivel(jogada.descarte)}
                >
                  <PedraYaku pedra={jogada.descarte} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {analisando && (
        <ModalAnalisarMao mao={maoEmMpsz(mao14)} aoFechar={() => setAnalisando(false)} />
      )}
      {vendoPontos && batida && (
        <ModalPontuacaoTsumo batida={batida} aoFechar={() => setVendoPontos(false)} />
      )}
    </>
  )
}
