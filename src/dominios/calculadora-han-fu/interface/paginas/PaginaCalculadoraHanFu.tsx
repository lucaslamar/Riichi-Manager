import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import SeletorVariante from '@/compartilhado/interface/SeletorVariante'
import { useConfigSanma } from '@/compartilhado/configuracoes/useConfigSanma'
import { useVarianteModulo } from '@/compartilhado/configuracoes/useVarianteModulo'
import type { Variante } from '@/compartilhado/mahjong/variante'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import {
  CardResultadoHanFu,
  ControleFu,
  ControleHan,
  ControleHonba,
  SeletorDealer,
  SeletorTipoVitoria,
  TabelaReferenciaRapida,
} from '../componentes/ControlesHanFu'
import { useCalculadoraHanFu, type AgariHanFu } from '../hooks/useCalculadoraHanFu'
import {
  converterHanFuParaCenterpiece,
  type ResultadoCalculoParaCenterpiece,
} from '@/dominios/centerpiece/logica/tipos-integracao'
import '../estilos/han-fu.css'

interface PropsPaginaCalculadoraHanFu {
  /** Aberta pelo modal de batida do Centerpiece: oya e vitória vêm da mesa. */
  aoUsarResultado?: (resultado: ResultadoCalculoParaCenterpiece) => void
  initialIsOya?: boolean
  initialAgari?: AgariHanFu
  initialHonba?: number
  /** Regra da mesa, quando aberta pela partida. */
  basengo?: boolean
  vencedorId?: string
  pagadorId?: string
  /** Variante da mesa, quando aberta pela partida. */
  variante?: Variante
  /** Aberta fora da partida (mesa do Torneio): mostra dealer e ron/tsumo. */
  comSeletores?: boolean
  /** Texto do botão de usar o resultado. */
  rotuloUsar?: string
}

/** Renderiza a calculadora direta por Han/Fu, sem montar a mao pedra por pedra. */
export default function PaginaCalculadoraHanFu({
  aoUsarResultado,
  initialIsOya,
  initialAgari,
  initialHonba,
  basengo,
  vencedorId,
  pagadorId,
  variante: varianteDaMesa,
  comSeletores = false,
  rotuloUsar,
}: PropsPaginaCalculadoraHanFu = {}) {
  const { t } = useI18n()
  const { regrasSanma } = useConfigSanma()
  const [varianteEscolhida, setVariante] = useVarianteModulo('han-fu')
  // Aberta pela partida, vale a variante da mesa; sozinha, a escolhida no seletor.
  const variante = aoUsarResultado ? (varianteDaMesa ?? 'yonma') : varianteEscolhida
  const {
    agari,
    setAgari,
    fu,
    setFu,
    fuDisponiveis,
    han,
    setHan,
    honba,
    setHonba,
    isOya,
    setIsOya,
    referenciaRapida,
    resultado,
  } = useCalculadoraHanFu({
    initialIsOya,
    initialAgari,
    initialHonba,
    basengo,
    variante,
    regrasSanma,
  })

  const podeUsar =
    !!aoUsarResultado &&
    resultado != null &&
    (agari === 'ron' ? resultado.ron != null : resultado.tsumo != null)

  const usarResultado = () => {
    if (!aoUsarResultado || !resultado) return
    aoUsarResultado(
      converterHanFuParaCenterpiece(resultado, {
        vencedorId,
        pagadorId,
        vencedorEhLeste: isOya,
      }),
    )
  }

  return (
    <section className="calculadora-han-fu">
      {/* Engrenagem no cabeçalho do app (aberta pelo Centerpiece, a tela é da mesa). */}
      {!aoUsarResultado && (
        <TituloTela titulo={t('menu.quickCalculatorShort')} acoes={<BotaoConfiguracoes />} />
      )}
      <section className="painel-principal-han-fu">
        {(!aoUsarResultado || comSeletores) && (
          <div className="seletores-topo-han-fu">
            {!aoUsarResultado && (
              <SeletorVariante
                valor={variante}
                aoMudar={setVariante}
                className="seletor-variante-han-fu"
              />
            )}
            <SeletorDealer isOya={isOya} aoMudar={setIsOya} />
            <SeletorTipoVitoria agari={agari} aoMudar={setAgari} />
          </div>
        )}

        <CardResultadoHanFu resultado={resultado} />

        <div className="controles-principais-han-fu" aria-label="Controles de han e fu">
          <ControleHan han={han} aoMudarHan={setHan} />
          <ControleFu han={han} fu={fu} fuDisponiveis={fuDisponiveis} aoMudarFu={setFu} />
        </div>

        <div className="controle-honba-linha-han-fu">
          <ControleHonba honba={honba} aoMudarHonba={setHonba} />
        </div>

        {aoUsarResultado && (
          <button
            type="button"
            className="btn-primario cp-btn-usar-resultado"
            onClick={usarResultado}
            disabled={!podeUsar}
          >
            <i className="fas fa-check" aria-hidden="true" />
            {rotuloUsar ?? t('centerpiece.win.useResult')}
          </button>
        )}
      </section>

      <TabelaReferenciaRapida referencia={referenciaRapida} />
    </section>
  )
}
