import { useId, useState } from 'react'
import { NARRACAO_PADRAO } from '@/compartilhado/adaptadores/voz'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useConfigNarracao } from '@/compartilhado/interface/narracao/useNarracao'
import {
  CONTRASTES,
  MOVIMENTOS,
  TAMANHOS_TEXTO,
  TEMPOS_AVISOS,
  usePreferencias,
} from '@/compartilhado/preferencias/PreferenciasProvider'
import { ModalConfirmacao } from '@/dominios/centerpiece/interface/componentes/ModaisPartida'
import CartaoNarracao from './CartaoNarracao'
import { CartaoAcao, CartaoSwitch } from './ListaAjustesApp'

const ROTULOS_TEXTO = {
  padrao: 'accessibility.textDefault',
  grande: 'accessibility.textLarge',
  maior: 'accessibility.textLarger',
  maximo: 'accessibility.textMax',
}
const ROTULOS_CONTRASTE = {
  automatico: 'accessibility.autoShort',
  ligado: 'accessibility.on',
  desligado: 'accessibility.offShort',
}
/** Nome lido dos rótulos curtos. */
const NOMES_CONTRASTE = { automatico: 'pages.themeAuto', desligado: 'accessibility.off' }
const ROTULOS_MOVIMENTO = { automatico: 'pages.themeAuto', reduzido: 'accessibility.motionReduced' }
const ROTULOS_AVISOS = {
  padrao: 'accessibility.textDefault',
  dobro: 'accessibility.noticeDouble',
  manual: 'accessibility.noticeManual',
}

/** Ajustes › Acessibilidade: o que depende da pessoa. As regras fixas estão em `.ai/ACESSIBILIDADE.md`. */
export default function GrupoAcessibilidade() {
  const { t } = useI18n()
  const preferencias = usePreferencias()
  const { alterar } = preferencias
  const { alterar: alterarNarracao } = useConfigNarracao()
  const [confirmando, setConfirmando] = useState(false)
  const idTitulo = useId()

  return (
    <section className="grupo-ajustes" aria-labelledby={idTitulo}>
      <h3 id={idTitulo}>{t('accessibility.title')}</h3>
      <CartaoOpcoes
        icone="fa-text-height"
        titulo={t('accessibility.textSize')}
        descricao={t('accessibility.textSizeHelp')}
        opcoes={TAMANHOS_TEXTO}
        rotulos={ROTULOS_TEXTO}
        valor={preferencias.tamanhoTexto}
        aoMudar={(valor) => alterar('tamanhoTexto', valor)}
      />
      <CartaoOpcoes
        icone="fa-circle-half-stroke"
        titulo={t('accessibility.contrast')}
        descricao={t('accessibility.contrastHelp')}
        opcoes={CONTRASTES}
        rotulos={ROTULOS_CONTRASTE}
        nomes={NOMES_CONTRASTE}
        valor={preferencias.contraste}
        aoMudar={(valor) => alterar('contraste', valor)}
      />
      <CartaoSwitch
        icone="fa-palette"
        titulo={t('accessibility.colorBlind')}
        descricao={t('accessibility.colorBlindHelp')}
        ligado={preferencias.daltonismo}
        aoMudar={(ligado) => alterar('daltonismo', ligado)}
      />
      <CartaoOpcoes
        icone="fa-person-running"
        titulo={t('accessibility.motion')}
        descricao={t('accessibility.motionHelp')}
        opcoes={MOVIMENTOS}
        rotulos={ROTULOS_MOVIMENTO}
        valor={preferencias.movimento}
        aoMudar={(valor) => alterar('movimento', valor)}
      />
      <CartaoSwitch
        icone="fa-hand-pointer"
        titulo={t('pages.largeTouchTargets')}
        descricao={t('pages.largeTouchTargetsHelp')}
        ligado={preferencias.toqueAmpliado}
        aoMudar={(ligado) => alterar('toqueAmpliado', ligado)}
      />
      <CartaoOpcoes
        icone="fa-hourglass-half"
        titulo={t('accessibility.noticeTime')}
        descricao={t('accessibility.noticeTimeHelp')}
        opcoes={TEMPOS_AVISOS}
        rotulos={ROTULOS_AVISOS}
        valor={preferencias.tempoAvisos}
        aoMudar={(valor) => alterar('tempoAvisos', valor)}
      />
      <CartaoNarracao />
      <CartaoAcao
        icone="fa-rotate-left"
        titulo={t('accessibility.reset')}
        descricao={t('accessibility.resetHelp')}
        aoTocar={() => setConfirmando(true)}
      />
      {confirmando && (
        <ModalConfirmacao
          titulo={t('accessibility.reset')}
          texto={t('accessibility.resetConfirm')}
          rotuloConfirmar={t('accessibility.reset')}
          aoConfirmar={() => {
            preferencias.restaurarAcessibilidade()
            alterarNarracao(NARRACAO_PADRAO)
            setConfirmando(false)
          }}
          aoFechar={() => setConfirmando(false)}
        />
      )}
    </section>
  )
}

/** Cartão com as opções em segmentos, como Tema e Pedras. Quatro que não cabem viram 2×2. */
function CartaoOpcoes<Opcao extends string>({
  icone,
  titulo,
  descricao,
  opcoes,
  rotulos,
  nomes = {},
  valor,
  aoMudar,
}: {
  icone: string
  titulo: string
  descricao: string
  opcoes: readonly Opcao[]
  rotulos: Record<Opcao, string>
  /** Nome para o leitor de tela quando o rótulo é abreviado. */
  nomes?: Partial<Record<Opcao, string>>
  valor: Opcao
  aoMudar: (valor: Opcao) => void
}) {
  const { t } = useI18n()
  const id = useId()
  return (
    <div
      className="cartao-regras cartao-regras--empilhado"
      role="radiogroup"
      aria-labelledby={id}
      aria-describedby={`${id}-ajuda`}
    >
      <i className={`fas ${icone} cartao-regras__icone`} aria-hidden="true" />
      <span className="cartao-regras__texto">
        <strong id={id}>{titulo}</strong>
        <span id={`${id}-ajuda`}>{descricao}</span>
      </span>
      <div className={`segmentos-tema${opcoes.length === 4 ? ' segmentos-tema--quatro' : ''}`}>
        {opcoes.map((opcao) => (
          <label key={opcao} className="segmento-tema">
            <input
              type="radio"
              name={`${id}-opcao`}
              value={opcao}
              aria-label={t(nomes[opcao] ?? rotulos[opcao])}
              checked={valor === opcao}
              onChange={() => aoMudar(opcao)}
            />
            <span>{t(rotulos[opcao])}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
