import { useEffect, useState } from 'react'
import { falar, lerNarracao, pararFala } from '@/compartilhado/adaptadores/voz'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import {
  configuracaoPadrao,
  pagamentoChombo,
  type CodigoPedra,
  type Mao,
} from '../../../logica/mao'
import BotaoCompartilharMao from '@/compartilhado/historia-mao/BotaoCompartilharMao'
import type { DadosHistoria } from '@/compartilhado/historia-mao/comporHistoria'
import { nivelDoCarimbo, sementeDoTexto } from '@/compartilhado/historia-mao/carimbo'
import { chavePatamar, nomeYakuExibido } from '../../../logica/nomesYaku'
import { ESTILO_MELD, HONRAS, NAIPES } from '../../constantes'
import { PedraSvg, PedrasMeld } from '../../compartilhado/componentes/PedraSvg'
import ExibicaoCompleta, {
  falaDoResultado,
  TagsVentos,
  VentosPagamento,
  ventosDosDemais,
} from './ExibicaoCompleta'

import { consumirDestaque, destaqueDoYaku } from './destaqueYaku'
import type { ContextoCenterpieceMao } from '@/dominios/centerpiece/logica/tipos-integracao'
import type { ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import { resumirMaoRiichi } from '@/dominios/gamificacao/logica/partidasConquistas'
import { useRegistrarDonoDaMao } from '@/dominios/perfil/interface/useRegistrarDonoDaMao'
import BotaoSalvarMao from '@/dominios/perfil/interface/maos-salvas/BotaoSalvarMao'
import './modal-resultado.css'

interface PropsModalResultado {
  mao: Mao
  resultado: any
  /** Ron em furiten: mostra o aviso de chombo no lugar da pontuação. */
  chomboFuriten: boolean
  /** Mão sem yaku: mostra o aviso de mão inválida no lugar da pontuação. */
  maoInvalida: boolean
  /** Regra da mesa: multa de chombo no valor de mangan (senão, de yakuman). */
  chomboMangan: boolean
  /** Texto lido pelo leitor de tela ao abrir (resumo do resultado). */
  descricaoAcessivel: string
  aoFechar: () => void
  /** Lixeira do cabeçalho: limpa a mão e começa uma nova. */
  aoNovaMao?: () => void
  /** Aberta pelo Centerpiece: botão que leva a pontuação para a mesa. */
  aoUsarMao?: () => void
  contextoCenterpiece?: ContextoCenterpieceMao
  /** Regras da mesa na hora do cálculo: a mão guardada para a dona diz se a Dora flamejante contou. */
  regras?: ConfiguracaoCalculo
  /** "De quem é a mão?" da finalização (id do jogador): a mão vai para o Perfil ou para o perfil fantasma dele. */
  donoMao?: string | null
}

/**
 * Modal de resultado da Calculadora de Mão. Construída sobre a Modal base;
 * aqui ficam só o conteúdo e as funcionalidades próprias dela:
 * - mão calculada com a pedra da batida destacada;
 * - pontuação completa (ExibicaoCompleta) ou aviso de chombo / sem yaku, com tom de alerta;
 * - rodapé de referência das pedras, exibido só em tablets largos deitados (ver CSS).
 */
export default function ModalResultado({
  mao,
  resultado,
  chomboFuriten,
  maoInvalida,
  chomboMangan,
  descricaoAcessivel,
  aoFechar,
  aoNovaMao,
  aoUsarMao,
  contextoCenterpiece,
  regras,
  donoMao = null,
}: PropsModalResultado) {
  const { t, numero, idioma } = useI18n()
  const [yakuSelecionado, setYakuSelecionado] = useState<string | null>(null)
  // Recalculado a cada render: as cotas são consumidas na ordem das pedras na tela.
  const destaque = yakuSelecionado ? destaqueDoYaku(yakuSelecionado, mao) : null
  const destacar = (pedra: CodigoPedra) => (destaque ? consumirDestaque(destaque, pedra) : false)
  const alerta = chomboFuriten || maoInvalida
  useRegistrarDonoDaMao(JSON.stringify({ mao, regras }), contextoCenterpiece || alerta ? null : donoMao, () => ({
    modo: 'riichi',
    ...resumirMaoRiichi(mao, resultado, regras),
  }))
  const chomboOya = mao.ventoAssento === '1'
  const multa = pagamentoChombo({ ...configuracaoPadrao, chomboMangan }, chomboOya)
  const pedraAgari = mao.agariMeld ? null : mao.pedras[mao.indiceAgari]
  const pedrasFechadas = mao.agariMeld
    ? mao.pedras
    : mao.pedras.filter((_pedra, indice) => indice !== mao.indiceAgari)

  const dadosDaHistoria = (): DadosHistoria => {
    const patamar = resultado.nome ? chavePatamar(resultado.nome) : null
    const nivel = nivelDoCarimbo(resultado.nome)
    const nomesYaku = (resultado.yaku ?? []).map(([nome]: [string]) => nome)
    return {
      patamar: patamar ? t(patamar.chave, patamar.parametros) : resultado.nome || undefined,
      resumo:
        resultado.yakuman > 0
          ? t('hanFu.limitYakumanTimes', { count: resultado.yakuman })
          : t('calculator.hanFuSummary', { han: resultado.han, fu: resultado.fu }),
      // Valor escrito como na lista de yaku do Resultado.
      yaku: (resultado.yaku ?? []).map(([nome, valor, ehYakuman]: [string, number, boolean]) => ({
        nome: nomeYakuExibido(nome, idioma),
        valor: ehYakuman
          ? t('calculator.yakumanShort', { count: valor })
          : valor < 0
            ? `−${t('calculator.hanCount', { count: -valor })}`
            : t('calculator.hanCount', { count: valor }),
      })),
      pontos: numero(resultado.pontos.total),
      forma: t(resultado.agari === 'tsumo' ? 'calculator.tsumo' : 'calculator.ron'),
      vencedor: contextoCenterpiece?.vencedorNome,
      // A semente vem da própria mão: o desgaste do carimbo é igual na prévia e na imagem.
      carimbo: nivel && {
        nivel,
        han: resultado.han,
        fu: resultado.fu,
        yakuman: resultado.yakuman,
        semente: sementeDoTexto(
          [
            resultado.nome,
            resultado.han,
            resultado.fu,
            resultado.pontos.total,
            resultado.agari,
            ...nomesYaku,
          ].join('|'),
        ),
      },
    }
  }

  // O resultado é falado ao abrir só com a Narração ligada.
  useEffect(() => {
    if (!lerNarracao().ativa) return
    falar(alerta ? descricaoAcessivel : falaDoResultado(resultado, mao.ventoAssento, t, numero))
    return pararFala
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const titulo = maoInvalida
    ? t('calculator.noYakuTitle')
    : chomboFuriten
      ? t('calculator.alert')
      : t('calculator.result')

  return (
    <Modal
      titulo={titulo}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="media"
      tom={alerta ? 'alerta' : 'padrao'}
      className="modal-resultado"
      rodape={<RodapeReferenciaPedras />}
      semBotaoFechar
      acoes={
        <>
          {!alerta && <BotaoCompartilharMao dados={dadosDaHistoria} />}
          {!alerta && <BotaoSalvarMao mao={mao} resultado={resultado} partidaReal={!!contextoCenterpiece} />}
          {/* Lápis: fecha o resultado e volta para a finalização (como o X ou o deslize). */}
          <button
            type="button"
            className="modal-acao"
            aria-label={t('actions.backToFinish')}
            title={t('actions.backToFinish')}
            onClick={aoFechar}
          >
            <i className="fas fa-pen" aria-hidden="true" />
          </button>
          {aoNovaMao && (
            <button
              type="button"
              className="modal-acao modal-acao--destrutiva"
              aria-label={t('actions.newHand')}
              title={t('actions.newHand')}
              onClick={aoNovaMao}
            >
              <i className="fas fa-trash" aria-hidden="true" />
            </button>
          )}
        </>
      }
    >
      <div className="sr-only" aria-live="polite">
        {descricaoAcessivel}
      </div>

      <div className="mao-calculada">
        {mao.pedras.length > 0 && (
          <div className="resultado-grupo-mao" aria-label={t('calculator.closedHand')}>
            {pedrasFechadas.map((pedra, indice) => (
              <span
                key={`${pedra}-${indice}`}
                className={`chip-pedra resultado-pedra${destacar(pedra) ? ' destaque-yaku' : ''}`}
              >
                <PedraSvg pedra={pedra} />
              </span>
            ))}
            {pedraAgari && (
              <span
                className={`chip-pedra resultado-pedra agari${
                  destaque?.batida || destacar(pedraAgari) ? ' destaque-yaku' : ''
                }`}
              >
                <PedraSvg pedra={pedraAgari} />
              </span>
            )}
          </div>
        )}
        {mao.melds.map((meld, indice) => {
          const temBatida = mao.agariMeld?.indiceMeld === indice
          // Sem curto-circuito: todas as pedras do grupo consomem a cota.
          const destacadas = meld.pedras.map(destacar).filter(Boolean).length
          const meldDestacado = destacadas > 0 || (destaque?.batida && temBatida)
          return (
            <span
              key={`${meld.tipo}-${indice}`}
              className={`resultado-meld resultado-meld-${meld.tipo}${meldDestacado ? ' destaque-yaku' : ''}`}
              style={{ borderColor: ESTILO_MELD[meld.tipo].borda }}
              aria-label={t(ESTILO_MELD[meld.tipo].rotulo)}
            >
              <PedrasMeld
                meld={meld}
                indiceAgari={temBatida ? mao.agariMeld?.indicePedra : undefined}
              />
            </span>
          )
        })}
      </div>

      {maoInvalida || chomboFuriten ? (
        // Mesmo esquema do resultado, invertido: quem errou paga a cada jogador.
        <div className="resultado-chombo">
          <strong>
            {maoInvalida ? t('calculator.noYakuTitle') : t('calculator.furitenChomboTitle')}
          </strong>
          <TagsVentos mao={mao} />
          <div className="pontos-chombo">-{numero(multa.total)}</div>
          <div className="pagamentos-resultado">
            {chomboOya ? (
              <span>
                <VentosPagamento ventos={ventosDosDemais(mao.ventoAssento)} />
                {t('calculator.everyoneReceives')} <strong>{numero(multa.demais)}</strong>
              </span>
            ) : (
              <>
                <span>
                  <VentosPagamento ventos={['1']} />
                  {t('calculator.eastReceives')} <strong>{numero(multa.leste)}</strong>
                </span>
                <span>
                  <VentosPagamento ventos={ventosDosDemais(mao.ventoAssento)} />
                  {t('calculator.othersReceive')} <strong>{numero(multa.demais)}</strong>
                </span>
              </>
            )}
          </div>
          <span className="motivo-chombo">
            {maoInvalida
              ? t('calculator.invalidNoYakuAnnounce')
              : t('calculator.invalidFuritenAnnounce')}
          </span>
          <span className="regra-chombo">
            {t('calculator.chomboPenaltyRule', {
              limit: t(chomboMangan ? 'hanFu.limitMangan' : 'hanFu.limitYakuman'),
            })}
          </span>
        </div>
      ) : (
        <>
          <ExibicaoCompleta
            resultado={resultado}
            mao={mao}
            yakuSelecionado={yakuSelecionado}
            aoSelecionarYaku={setYakuSelecionado}
            contextoCenterpiece={contextoCenterpiece}
          />
          {aoUsarMao && (
            <button
              type="button"
              className="btn-primario cp-btn-usar-resultado"
              onClick={aoUsarMao}
            >
              <i className="fas fa-check" aria-hidden="true" />
              {t('centerpiece.win.useResult')}
            </button>
          )}
        </>
      )}
    </Modal>
  )
}

/** Referência visual MAN/PIN/SOU/HONRAS para conferir as pedras na mesa. */
function RodapeReferenciaPedras() {
  const { t } = useI18n()
  return (
    <div className="rodape-pedras" aria-hidden="true">
      {NAIPES.map(({ naipe, rotulo }) => (
        <div key={naipe} className="rodape-pedras-linha">
          <span className="rodape-pedras-rotulo">{rotulo.replace(/\s*\(.*\)\s*/, '')}</span>
          <div className="rodape-pedras-tiles">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((numero) => (
              <span key={numero} className="rodape-pedra-ref">
                <PedraSvg pedra={`${numero}${naipe}` as CodigoPedra} />
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="rodape-pedras-linha">
        <span className="rodape-pedras-rotulo">{t('calculator.honors')}</span>
        <div className="rodape-pedras-tiles">
          {HONRAS.map((pedra) => (
            <span key={pedra} className="rodape-pedra-ref">
              <PedraSvg pedra={pedra} />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
