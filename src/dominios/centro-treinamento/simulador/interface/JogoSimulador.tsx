import { useMemo, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { codigoPedra } from '@/dominios/analisador-descarte/logica/pedras'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { ModalAnalisarMao } from '../../interface/ModalAnalisarMao'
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
import { CartaoJogada } from './CartaoJogada'
import { ModalPontuacaoTsumo } from './ModalPontuacaoTsumo'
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
 * histórico, o mais novo em cima, ao lado dos descartes no tablet.
 */
export function JogoSimulador({
  mesa,
  opcoes,
  aoNovaMao,
  aoCarregar,
}: {
  mesa: Mesa
  opcoes: OpcoesSimulador
  aoNovaMao: () => void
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

  const mao14 = maoCompleta(estado)
  const melhores = useMemo(
    () => (opcoes.dicas && !estado.fim ? melhoresDescartes(opcoesDoTurno(maoCompleta(estado), estado.descartes, mesa.indicador)) : []),
    [opcoes.dicas, estado, mesa.indicador],
  )
  const batida = useMemo(() => batidaDoTsumo(estado, mesa), [estado, mesa])
  const pedras = [
    ...estado.mao.map((pedra) => ({ pedra, comprada: false })),
    ...(estado.compra === null ? [] : [{ pedra: estado.compra, comprada: true }]),
  ]
  const limite = limiteDeCompras(opcoes.duracao, mesa)
  const turno = Math.min(estado.jogadas.length + 1, limite)

  const descartarPedra = (pedra: number) => {
    setEstados([...estados, descartar(estado, mesa, opcoes.duracao, pedra)])
    setSelecionada(null)
    setAviso(null)
  }
  const tocar = (indice: number) => {
    if (estado.fim) return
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

  return (
    <>
      <p className="sim-status" role="status">
        <span>
          {opcoes.duracao === 'real'
            ? t('training.simulator.turn', { n: numero(turno), total: numero(limite) })
            : t('training.simulator.turnFree', { n: numero(turno) })}
        </span>
        <span aria-label={t('training.simulator.wall', { n: numero(mesa.muralha.length - estado.proxima) })}>
          <i className="fas fa-layer-group" aria-hidden="true" />{' '}
          <span aria-hidden="true">{numero(mesa.muralha.length - estado.proxima)}</span>
        </span>
      </p>
      <ul className="treino-contexto sim-contexto">
        <ItemContexto rotulo={t('training.simulator.round')} pedra={Number(mesa.ventoRodada[0]) + 26} />
        <ItemContexto rotulo={t('training.simulator.seat')} pedra={Number(mesa.ventoAssento[0]) + 26} />
        <ItemContexto rotulo={t('training.simulator.dora')} pedra={mesa.indicador} />
      </ul>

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
              disabled={estado.fim !== null}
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
        <section className={`sim-fim ${estado.fim}`} aria-live="polite">
          <h2>{t(`training.simulator.end.${estado.fim}`)}</h2>
          <p>{t(`training.simulator.end.${estado.fim}Text`)}</p>
          {batida && (
            <button type="button" className="btn-contorno" onClick={() => setVendoPontos(true)}>
              <i className="fas fa-calculator" aria-hidden="true" /> {t('training.simulator.end.seeScore')}
            </button>
          )}
        </section>
      ) : (
        <button
          type="button"
          className="treino-botao-principal sim-descartar"
          disabled={selecionada === null}
          onClick={() => selecionada !== null && descartarPedra(pedras[selecionada].pedra)}
        >
          {selecionada === null
            ? t('training.simulator.discard')
            : t('training.simulator.discardTile', { tile: nomePedraAcessivel(codigoPedra(pedras[selecionada].pedra)) })}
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
        <button type="button" className="btn-contorno" disabled={mao14.length !== 14} onClick={() => setAnalisando(true)}>
          <i className="fas fa-magnifying-glass-chart" aria-hidden="true" /> {t('training.simulator.analyze')}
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
                .map((jogada, indice) => <CartaoJogada key={indice} jogada={jogada} numero={indice + 1} />)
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
                <li key={indice} className={jogada.cor} aria-label={nomePedraAcessivel(jogada.descarte)}>
                  <PedraYaku pedra={jogada.descarte} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {analisando && <ModalAnalisarMao mao={maoEmMpsz(mao14)} aoFechar={() => setAnalisando(false)} />}
      {vendoPontos && batida && <ModalPontuacaoTsumo batida={batida} aoFechar={() => setVendoPontos(false)} />}
    </>
  )
}
