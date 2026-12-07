import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import { novaSemente } from '@/compartilhado/sorteio/semente'
import { codigoPedra, TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { OpcoesAjuste } from '../../interface/BotaoAjustesTreino'
import type { Duracao } from '../logica/jogo'
import {
  CONTEXTO_SORTEADO,
  lerMaoDigitada,
  montarMesa,
  VENTOS_ASSENTO,
  VENTOS_RODADA,
  type ContextoEscolhido,
  type ErroMao,
  type Mesa,
} from '../logica/muralha'
import { JogoSimulador } from './JogoSimulador'
import '../../interface/treino.css'
import './simulador.css'

export interface OpcoesSimulador {
  duracao: Duracao
  contexto: ContextoEscolhido
  dicas: boolean
}

const OPCOES_PADRAO: OpcoesSimulador = { duracao: 'real', contexto: CONTEXTO_SORTEADO, dicas: false }
const DURACOES: Duracao[] = ['real', 'tenpai']
const TODAS_AS_PEDRAS = Array.from({ length: TOTAL_TIPOS }, (_, pedra) => codigoPedra(pedra))

type ErroInicio = ErroMao | { erro: 'indicador'; pedra: string }

function textoDoErro(traduzir: ReturnType<typeof useI18n>['t'], erro: ErroInicio): string {
  if (erro.erro === 'quantidade') return traduzir('training.simulator.errors.count', { n: erro.n })
  if (erro.erro === 'copias') return traduzir('training.simulator.errors.copies', { tile: erro.pedra })
  if (erro.erro === 'indicador') return traduzir('training.simulator.errors.indicator', { tile: erro.pedra })
  return traduzir('training.simulator.errors.format')
}

/** Um contexto escolhido ou sorteado: o vento ou o indicador, pelo nome da pedra. */
function SeletorPedra({
  rotulo,
  pedras,
  valor,
  aoMudar,
}: {
  rotulo: string
  pedras: readonly string[]
  valor: string | null
  aoMudar: (pedra: string | null) => void
}) {
  const { t } = useI18n()
  return (
    <label className="sim-seletor">
      <span>{rotulo}</span>
      <select value={valor ?? ''} onChange={(evento) => aoMudar(evento.target.value || null)}>
        <option value="">{t('training.simulator.randomValue')}</option>
        {pedras.map((pedra) => (
          <option key={pedra} value={pedra}>
            {nomePedraAcessivel(pedra)}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Começo: mão aleatória ou digitada, e as opções da mão (duração, contexto e dicas). */
function InicioSimulador({
  opcoes,
  aoMudarOpcoes,
  texto,
  aoMudarTexto,
  focarMao,
  aoComecar,
}: {
  opcoes: OpcoesSimulador
  aoMudarOpcoes: (opcoes: OpcoesSimulador) => void
  texto: string
  aoMudarTexto: (texto: string) => void
  focarMao: boolean
  aoComecar: (pedras: number[] | null) => ErroInicio | null
}) {
  const { t } = useI18n()
  const [erro, setErro] = useState<ErroInicio | null>(null)
  const campoRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (focarMao) campoRef.current?.focus()
  }, [focarMao])

  const carregar = () => {
    const lida = lerMaoDigitada(texto)
    setErro('erro' in lida ? lida : aoComecar(lida.pedras))
  }
  const mudarContexto = (contexto: Partial<ContextoEscolhido>) =>
    aoMudarOpcoes({ ...opcoes, contexto: { ...opcoes.contexto, ...contexto } })

  return (
    <div className="sim-inicio">
      <button type="button" className="treino-botao-principal sim-aleatoria" onClick={() => setErro(aoComecar(null))}>
        <i className="fas fa-shuffle" aria-hidden="true" /> {t('training.simulator.random')}
      </button>

      <form
        className="sim-especifica"
        onSubmit={(evento) => {
          evento.preventDefault()
          carregar()
        }}
      >
        <label htmlFor="sim-mao">{t('training.simulator.specific')}</label>
        <p className="treino-dica">{t('training.simulator.specificHelp')}</p>
        <div className="sim-especifica-linha">
          <input
            ref={campoRef}
            id="sim-mao"
            type="text"
            inputMode="text"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            placeholder="123m456p789s1122z"
            value={texto}
            aria-invalid={erro !== null}
            aria-describedby={erro ? 'sim-mao-erro' : undefined}
            onChange={(evento) => aoMudarTexto(evento.target.value)}
          />
          <button type="submit" className="btn-contorno">
            {t('training.simulator.load')}
          </button>
        </div>
        {erro && (
          <p id="sim-mao-erro" className="sim-erro" role="alert">
            <TextoComPedras texto={textoDoErro(t, erro)} />
          </p>
        )}
      </form>

      <section className="sim-opcoes" aria-labelledby="sim-opcoes-titulo">
        <h2 id="sim-opcoes-titulo">{t('training.simulator.options')}</h2>
        <OpcoesAjuste
          rotulo={t('training.simulator.duration')}
          opcoes={DURACOES}
          atual={opcoes.duracao}
          nome={(duracao) => t(`training.simulator.durations.${duracao}`)}
          aoEscolher={(duracao) => aoMudarOpcoes({ ...opcoes, duracao })}
        />
        <fieldset className="treino-ajuste">
          <legend>{t('training.simulator.context')}</legend>
          <div className="sim-seletores">
            <SeletorPedra
              rotulo={t('training.simulator.roundWind')}
              pedras={VENTOS_RODADA}
              valor={opcoes.contexto.ventoRodada}
              aoMudar={(ventoRodada) => mudarContexto({ ventoRodada })}
            />
            <SeletorPedra
              rotulo={t('training.simulator.seatWind')}
              pedras={VENTOS_ASSENTO}
              valor={opcoes.contexto.ventoAssento}
              aoMudar={(ventoAssento) => mudarContexto({ ventoAssento })}
            />
            <SeletorPedra
              rotulo={t('training.simulator.doraIndicator')}
              pedras={TODAS_AS_PEDRAS}
              valor={opcoes.contexto.indicador}
              aoMudar={(indicador) => mudarContexto({ indicador })}
            />
          </div>
        </fieldset>
        <label className="sim-dicas">
          <input
            type="checkbox"
            checked={opcoes.dicas}
            onChange={(evento) => aoMudarOpcoes({ ...opcoes, dicas: evento.target.checked })}
          />
          <span>
            <strong>{t('training.simulator.hints')}</strong>
            <span>{t('training.simulator.hintsHelp')}</span>
          </span>
        </label>
      </section>
    </div>
  )
}

/**
 * Simulador de eficiência (spec simulador.md): começa numa mão aleatória ou
 * digitada, ou direto numa mão do Treino ("Jogar esta mão"), e joga compra a
 * compra com a cor de cada descarte.
 */
export function TelaSimulador({ maoInicial, aoSair }: { maoInicial?: string; aoSair: () => void }) {
  const { t } = useI18n()
  useVoltarPorDeslize(aoSair)
  const [opcoes, setOpcoes] = useState<OpcoesSimulador>(OPCOES_PADRAO)
  const [texto, setTexto] = useState(maoInicial ?? '')
  const [focarMao, setFocarMao] = useState(false)

  const montar = (pedras: number[] | null, comOpcoes: OpcoesSimulador) => {
    const semente = novaSemente()
    const mesa = montarMesa(semente, pedras, comOpcoes.contexto)
    return mesa ? { semente, mesa } : null
  }
  const [partida, setPartida] = useState<{ semente: string; mesa: Mesa } | null>(() => {
    const lida = maoInicial ? lerMaoDigitada(maoInicial) : null
    return lida && 'pedras' in lida ? montar(lida.pedras, OPCOES_PADRAO) : null
  })

  const comecar = (pedras: number[] | null): ErroInicio | null => {
    const nova = montar(pedras, opcoes)
    if (!nova) return { erro: 'indicador', pedra: opcoes.contexto.indicador ?? '' }
    setPartida(nova)
    return null
  }

  return (
    <section className="ptd-inicio treino simulador">
      <TituloTela titulo={t('training.modes.simulador.name')} aoVoltar={aoSair} />
      {partida ? (
        <JogoSimulador
          key={partida.semente}
          mesa={partida.mesa}
          opcoes={opcoes}
          aoNovaMao={() => setPartida(montar(null, opcoes) ?? montar(null, { ...opcoes, contexto: CONTEXTO_SORTEADO }))}
          aoCarregar={() => {
            setPartida(null)
            setFocarMao(true)
          }}
        />
      ) : (
        <InicioSimulador
          opcoes={opcoes}
          aoMudarOpcoes={setOpcoes}
          texto={texto}
          aoMudarTexto={setTexto}
          focarMao={focarMao}
          aoComecar={comecar}
        />
      )}
    </section>
  )
}
