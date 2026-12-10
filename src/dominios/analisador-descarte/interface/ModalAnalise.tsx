import { useState } from 'react'
import '@/dominios/calculadora-mao/interface/modais/ajuda-secoes/ajuda-secoes.css'
import type { Updater } from 'use-immer'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import type { ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import type { Acao } from '@/dominios/calculadora-mao/logica/tipos'
import {
  nomePedraAcessivel,
  proximaDoraIndicada,
} from '@/dominios/calculadora-mao/interface/constantes'
import { SeletorVentos } from '@/dominios/calculadora-mao/interface/finalizacao-mao/componentes/SeletoresMao'
import { TecladoContextual } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/TecladoContextual'
import { BotaoToggle } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/Botoes'
import { IndicadoresDora } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/IndicadoresDora'
import type { AlvoYaku, Prioridade } from '../logica/tipos'
import { DescartesJogadores } from './DescartesJogadores'
import { PedrasIsoladas } from './AvisoShantenLonge'
import { ConferirTenhou } from './ConferirTenhou'
import { ListaOpcoesDescarte } from './ListaOpcoesDescarte'
import { TabelaDescartes } from './TabelaDescartes'
import { COR_ATIVA, rotuloShanten } from './rotulos'
import type { EstadoAnaliseDescarte } from './useAnaliseDescarte'
import type { Jogador } from '../logica'
import './analisador.css'

const ALVOS: AlvoYaku[] = [
  'eficiencia',
  'honitsu',
  'chinitsu',
  'tanyao',
  'chiitoitsu',
  'toitoi',
  'yakuhai',
  'sanshoku',
  'ittsu',
]
const PRIORIDADES: Prioridade[] = ['velocidade', 'valor']

const ACAO_DORA: Acao = { tipo: 'dora' }
/** O que querem dizer os ranques de segurança (Riichi Book 1, tabela 6.4). */
function LegendaRanques() {
  const { t } = useI18n()
  return (
    <ul className="legenda-ranques">
      <li>
        <strong>100%, AAA a A</strong> {t('discardAnalyzer.rankLegend.safe')}
      </li>
      <li>
        <strong>BBB a B, CC, C</strong> {t('discardAnalyzer.rankLegend.medium')}
      </li>
      <li className="perigosa">
        <strong>DDD, DD, D</strong> {t('discardAnalyzer.rankLegend.danger')}
      </li>
    </ul>
  )
}

interface PropsModalAnalise {
  mao: Mao
  configuracao: ConfiguracaoCalculo
  analise: EstadoAnaliseDescarte
  atualizarMao: Updater<Mao>
  /** Sem ação pendente, diz se ainda há cópia livre da pedra. */
  podeSelecionarPedra: (pedra: string) => boolean
}

export function ModalAnalise({
  mao,
  configuracao,
  atualizarMao,
  podeSelecionarPedra,
  analise,
}: PropsModalAnalise) {
  const { t } = useI18n()
  const { resultado, alvo, setAlvo, prioridade, setPrioridade, setAberta } = analise
  const fechar = () => setAberta(false)
  const comparacao = resultado?.comparacaoAlvo
  const [editandoDora, setEditandoDora] = useState(false)
  const [ajudaDescartes, setAjudaDescartes] = useState(false)
  const dorasReais = new Set(
    mao.dora.map((indicador) => proximaDoraIndicada(indicador, !!mao.sanma).replace(/^0/, '5')),
  )
  const alternarRiichi = (quem: Jogador) =>
    analise.setEmRiichi(
      analise.emRiichi.includes(quem)
        ? analise.emRiichi.filter((outro) => outro !== quem)
        : [...analise.emRiichi, quem],
    )

  return (
    <Modal
      titulo={t('discardAnalyzer.title')}
      aoFechar={fechar}
      rotuloFechar={t('discardAnalyzer.close')}
      tamanho="media"
      className="modal-analise-descarte"
      rodape={
        <button type="button" className="btn-primario btn-aplicar-analise" onClick={fechar}>
          {t('discardAnalyzer.apply')}
        </button>
      }
    >
      <section className="analise-secao">
        <h4 className="analise-subtitulo">{t('discardAnalyzer.settings')}</h4>
        <div className="analise-controles">
          <label className="analise-campo">
            <span>{t('discardAnalyzer.target')}</span>
            <select value={alvo} onChange={(evento) => setAlvo(evento.target.value as AlvoYaku)}>
              {ALVOS.map((opcao) => (
                <option key={opcao} value={opcao}>
                  {t(`discardAnalyzer.targets.${opcao}`)}
                </option>
              ))}
            </select>
          </label>
          <div
            className="analise-campo"
            role="radiogroup"
            aria-label={t('discardAnalyzer.priority')}
          >
            <span>{t('discardAnalyzer.priority')}</span>
            <div className="analise-segmentado">
              {PRIORIDADES.map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  role="radio"
                  aria-checked={prioridade === opcao}
                  className={prioridade === opcao ? 'ativo' : ''}
                  onClick={() => setPrioridade(opcao)}
                >
                  {t(opcao === 'velocidade' ? 'discardAnalyzer.speed' : 'discardAnalyzer.value')}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* Vento do assento e da rodada: decidem o Yakuhai (valor) e os pares de valor, como na finalização. */}
        <div className="analise-ventos">
          <SeletorVentos mao={mao} atualizarMao={atualizarMao} />
        </div>
      </section>

      {analise.longe && (
        <section className="analise-secao">
          <h4 className="analise-subtitulo">{t('discardAnalyzer.isolated')}</h4>
          <p className="analise-motivo">
            {t('discardAnalyzer.isolatedHint', {
              shanten: rotuloShanten(t, analise.longe.shanten),
            })}
          </p>
          <PedrasIsoladas isoladas={analise.longe.isoladas} />
          {analise.longe.isoladas.some((isolada) => isolada.perigo) ? (
            <LegendaRanques />
          ) : (
            <p className="analise-motivo">{t('discardAnalyzer.noSafetyYet')}</p>
          )}
        </section>
      )}

      {resultado && (
        <section className="analise-secao">
          <h4 className="analise-subtitulo">{t('discardAnalyzer.options')}</h4>
          {comparacao && (
            <p className="analise-comparacao">
              {t('discardAnalyzer.comparison', {
                eficiencia: rotuloShanten(t, resultado.shantenEficiencia),
                alvo: `${t(`discardAnalyzer.targets.${comparacao.alvo}`)}${
                  comparacao.naipe
                    ? ` (${t(`discardAnalyzer.suits.${comparacao.naipe}`)})`
                    : comparacao.sequencia
                      ? ` (${comparacao.sequencia})`
                      : ''
                }`,
                shanten: rotuloShanten(t, comparacao.shanten),
              })}
            </p>
          )}
          {analise.defesa && (
            <p className={`analise-defesa ${analise.defesa}`}>
              <i className="fas fa-shield-halved" aria-hidden="true" />{' '}
              {t(`discardAnalyzer.defense.${analise.defesa}`, {
                tile: nomePedraAcessivel(resultado.opcoes[0].pedra),
              })}
            </p>
          )}
          {analise.conselhoRiichi && (
            <p className={`analise-riichi ${analise.conselhoRiichi.riichi ? 'sim' : 'nao'}`}>
              <strong>
                {t(
                  analise.conselhoRiichi.riichi
                    ? 'discardAnalyzer.riichiYes'
                    : 'discardAnalyzer.riichiNo',
                )}
              </strong>{' '}
              {t(`discardAnalyzer.riichiReasons.${analise.conselhoRiichi.motivo}`)}
            </p>
          )}
          {resultado.motivo && (
            <p className="analise-motivo">
              <i className="fas fa-lightbulb" aria-hidden="true" />{' '}
              {t('discardAnalyzer.why', {
                tile: nomePedraAcessivel(resultado.opcoes[0].pedra),
                motivo: t(`discardAnalyzer.reasons.${resultado.motivo}`),
              })}
            </p>
          )}
          <ListaOpcoesDescarte
            opcoes={resultado.opcoes}
            mao={mao.pedras}
            melds={mao.melds.length}
            motivo={resultado.motivo}
          />
          {resultado.opcoes.some((opcao) => Object.keys(opcao.seguranca ?? {}).length > 0) ? (
            <LegendaRanques />
          ) : (
            <p className="analise-motivo">{t('discardAnalyzer.noSafetyYet')}</p>
          )}
        </section>
      )}

      {(resultado || analise.longe) && (
        <section className="analise-secao">
          <h4 className="analise-subtitulo">{t('discardAnalyzer.allDiscards')}</h4>
          <p className="analise-motivo">{t('discardAnalyzer.allDiscardsHint')}</p>
          <TabelaDescartes
            opcoes={resultado ? resultado.opcoes : (analise.longe?.opcoes ?? [])}
            motivo={resultado?.motivo}
          />
        </section>
      )}

      <section className="analise-secao">
        <h4 className="analise-subtitulo">{t('discardAnalyzer.dora')}</h4>
        <div className="descartes-finalizacao analise-dora">
          <BotaoToggle
            rotulo={`${t('calculator.doraIndicators')} (${mao.dora.length})`}
            ativo={editandoDora}
            corAtiva={COR_ATIVA}
            desabilitado={false}
            aoClicar={() => setEditandoDora(!editandoDora)}
          />
          {editandoDora && (
            <div className="painel-contextual-finalizacao">
              <TecladoContextual
                acaoPendente={ACAO_DORA}
                configuracao={configuracao}
                dorasReais={dorasReais}
                podeSelecionarPedra={(pedra) => mao.dora.length < 10 && podeSelecionarPedra(pedra)}
                aoAdicionarPedra={(pedra) =>
                  atualizarMao((rascunho) => {
                    rascunho.dora.push(pedra)
                  })
                }
              />
            </div>
          )}
          {editandoDora && (
            <IndicadoresDora
              mao={mao}
              atualizarMao={atualizarMao}
              tipo="dora"
              aoLimparIndicadores={() =>
                atualizarMao((rascunho) => {
                  rascunho.dora = []
                })
              }
            />
          )}
        </div>
      </section>

      <section className="analise-secao">
        <h4 className="analise-subtitulo analise-subtitulo-ajuda">
          {t('discardAnalyzer.discards')}
          <button
            type="button"
            className="botao-ajuda-secao"
            aria-haspopup="dialog"
            aria-label={t('discardAnalyzer.discardsHelp')}
            onClick={() => setAjudaDescartes(!ajudaDescartes)}
          >
            <span className="botao-ajuda-secao-circulo" aria-hidden="true">
              ?
            </span>
          </button>
        </h4>
        {ajudaDescartes && (
          <Modal
            titulo={t('discardAnalyzer.discardsHelp')}
            aoFechar={() => setAjudaDescartes(false)}
            rotuloFechar={t('discardAnalyzer.close')}
            tamanho="media"
            className="modal-ajuda-descartes"
          >
            <h5 className="ajuda-descartes-titulo">{t('discardAnalyzer.helpWhoTitle')}</h5>
            <ul className="ajuda-descartes">
              <li>
                <strong>{t('discardAnalyzer.shimocha')}:</strong>{' '}
                {t('discardAnalyzer.helpShimocha')}
              </li>
              <li>
                <strong>{t('discardAnalyzer.toimen')}:</strong> {t('discardAnalyzer.helpToimen')}
              </li>
              <li>
                <strong>{t('discardAnalyzer.kamicha')}:</strong> {t('discardAnalyzer.helpKamicha')}
              </li>
              <li>
                <strong>{t('discardAnalyzer.mesa')}:</strong> {t('discardAnalyzer.tableHint')}
              </li>
            </ul>
            <h5 className="ajuda-descartes-titulo">{t('discardAnalyzer.helpUseTitle')}</h5>
            <ul className="ajuda-descartes">
              <li>{t('discardAnalyzer.ownDiscardsHint')}</li>
              <li>{t('discardAnalyzer.helpOthers')}</li>
              <li>{t('discardAnalyzer.riichiHint')}</li>
              <li>{t('discardAnalyzer.note')}</li>
            </ul>
          </Modal>
        )}
        <DescartesJogadores
          configuracao={configuracao}
          proprios={mao.descartes}
          aoMudarProprios={(descartes) =>
            atualizarMao((rascunho) => {
              rascunho.descartes = descartes
            })
          }
          oponentes={analise.descartesOponentes}
          aoMudar={analise.setDescartesOponentes}
          emRiichi={analise.emRiichi}
          aoAlternarRiichi={alternarRiichi}
          sanma={!!mao.sanma}
        />
      </section>

      {/* Conferir no tenhou por último (pedido do usuário): a análise vem primeiro. */}
      <section className="analise-secao">
        <ConferirTenhou pedras={mao.pedras} temMeld={mao.melds.length > 0} />
      </section>
    </Modal>
  )
}
