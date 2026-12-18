import { useRef, useState, type TouchEvent } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { toqueIgnorado } from '@/compartilhado/interface/hooks/useDeslizeHorizontal'
import AjudaCampo from '@/compartilhado/interface/componentes/AjudaCampo'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import {
  CONJUNTOS_REGISTRO,
  conjuntoDasRegras,
  PRESETS_REGISTRO,
  regrasDoPreset,
  umaResumida,
  type ConjuntoRegistro,
  type RegrasPontuacao,
} from '../../logica/regrasPontuacao'
import { umaDoPrimeiroEQuarto, umaValida } from '../../logica/uma'
import { calcularOka } from '../../logica/configMesa'
import { regraSaidaValida, type RegraSaida } from '../../logica/saidaDaPartida'
import { apostasValidas, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import CamposApostas from './CamposApostas'
import CamposSaida from './CamposSaida'
import CampoTobi from './CampoTobi'
import BotoesOpcao from './BotoesOpcao'
import CampoUma, { CampoInteiro } from './CampoUma'
import EscolhaOka from './EscolhaOka'

/** Tipo de partida e ordem dos ventos, que ficam junto das regras. */
interface OpcoesPartidaRegistro {
  tipoPartida: 'leste' | 'hanchan'
  /** undefined: a mesa já vem com os ventos (clube) e a pergunta some. */
  ordemVentos?: boolean
  saida: RegraSaida
  /** undefined: a folha não mostra apostas. */
  apostas?: ConfigApostas
}

/** Deslize (px) bem mais horizontal que vertical para trocar de conjunto. */
const DISTANCIA_DESLIZE = 60

/** "25.000 pontos · retorno 30.000 · uma 15/5", igual ao resumo da criação de mesa. */
export function useResumo() {
  const { t, numero, idioma } = useI18n()
  return (regras: Omit<RegrasPontuacao, 'tobi'>) =>
    t('match.setup.rulesSummary', {
      start: numero(regras.pontosPartida),
      target: numero(regras.pontosRetorno),
      // No meio da frase: "uma flutuante".
      uma: umaResumida(regras.uma) ?? t('tableConfig.umaFloating').toLocaleLowerCase(idioma),
    })
}

/**
 * Regras de pontuação de "Registrar partida finalizada": a folha com o conjunto
 * (Clube · EMA · WRC) e os campos, aberta pelo ícone de controles do topo. Mudou
 * qualquer valor, vira Personalizado. Só o que muda a pontuação final aparece aqui.
 */
export default function RegrasPontuacaoRegistro({
  conjunto,
  regras,
  opcoes,
  aoSalvar,
  pontosAtuais,
  editando,
  setEditando,
}: {
  conjunto: ConjuntoRegistro
  regras: RegrasPontuacao
  opcoes: OpcoesPartidaRegistro
  aoSalvar: (
    conjunto: ConjuntoRegistro,
    regras: RegrasPontuacao,
    opcoes: OpcoesPartidaRegistro,
  ) => void
  pontosAtuais?: readonly number[]
  /** Folha aberta: quem abre é o ícone do topo da tela. */
  editando: boolean
  setEditando: (aberta: boolean) => void
}) {
  if (!editando) return null
  return (
    <FolhaRegras
      conjuntoInicial={conjunto}
      inicial={regras}
      opcoesIniciais={opcoes}
      pontosAtuais={pontosAtuais}
      aoFechar={() => setEditando(false)}
      aoSalvar={(novoConjunto, novas, novasOpcoes) => {
        aoSalvar(novoConjunto, novas, novasOpcoes)
        setEditando(false)
      }}
    />
  )
}

/** Uma linha por conjunto, com os números lidos dos presets, e o que são oka e uma. */
function AjudaConjuntos() {
  const { t } = useI18n()
  const resumo = useResumo()
  return (
    <>
      <ul className="reg-ajuda-lista">
        {CONJUNTOS_REGISTRO.map((id) => (
          <li key={id}>
            <strong>{t(`match.manual.rulesets.${id}`)}:</strong>{' '}
            {t(`match.manual.rulesetsHelp.${id}`)}
            {id !== 'personalizado' && (
              <span className="ptd-apoio"> ({resumo(regrasDoPreset(id))})</span>
            )}
          </li>
        ))}
      </ul>
      <p>
        <strong>{t('tableConfig.okaLabel')}:</strong> {t('tableConfig.okaHelp')}
      </p>
      <p>
        <strong>{t('tableConfig.umaLabel')}:</strong> {t('tableConfig.umaHelp')}
      </p>
    </>
  )
}

/** Folha com o conjunto e os campos; nada muda até tocar em Salvar. */
function FolhaRegras({
  conjuntoInicial,
  inicial,
  opcoesIniciais,
  pontosAtuais,
  aoFechar,
  aoSalvar,
}: {
  conjuntoInicial: ConjuntoRegistro
  inicial: RegrasPontuacao
  opcoesIniciais: OpcoesPartidaRegistro
  pontosAtuais?: readonly number[]
  aoFechar: () => void
  aoSalvar: (
    conjunto: ConjuntoRegistro,
    regras: RegrasPontuacao,
    opcoes: OpcoesPartidaRegistro,
  ) => void
}) {
  const { t } = useI18n()
  const [rascunho, setRascunho] = useState(inicial)
  const [opcoes, setOpcoes] = useState(opcoesIniciais)
  // O preset tocado por último: EMA e WRC têm os mesmos números, e um não vira o outro.
  const [tocado, setTocado] = useState<ConjuntoRegistro>(conjuntoInicial)
  const conjunto = conjuntoDasRegras(rascunho, tocado)
  const { pontosPartida, pontosRetorno, uma } = rascunho
  const mudar = (mudanca: Partial<RegrasPontuacao>) =>
    setRascunho((atual) => ({ ...atual, ...mudanca }))
  const escolher = (id: ConjuntoRegistro) => {
    setTocado(id)
    if (id !== 'personalizado') setRascunho(regrasDoPreset(id))
  }

  // Deslizar para o lado troca o conjunto (Clube → EMA → WRC → Clube), como virar página.
  const inicioToque = useRef<{ x: number; y: number } | null>(null)
  const propsToque = {
    onTouchStart: (evento: TouchEvent) => {
      const toque = evento.touches[0]
      inicioToque.current =
        evento.touches.length === 1 && toque && !toqueIgnorado(evento.target)
          ? { x: toque.clientX, y: toque.clientY }
          : null
    },
    onTouchEnd: (evento: TouchEvent) => {
      const comeco = inicioToque.current
      inicioToque.current = null
      const toque = evento.changedTouches[0]
      if (!comeco || !toque) return
      const deltaX = toque.clientX - comeco.x
      const deltaY = toque.clientY - comeco.y
      if (Math.abs(deltaX) < DISTANCIA_DESLIZE || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return
      const atual = Math.max(
        0,
        PRESETS_REGISTRO.indexOf(tocado as (typeof PRESETS_REGISTRO)[number]),
      )
      const passo = deltaX < 0 ? 1 : -1
      escolher(
        PRESETS_REGISTRO[(atual + passo + PRESETS_REGISTRO.length) % PRESETS_REGISTRO.length],
      )
    },
  }

  return (
    <Modal
      titulo={t('match.manual.sheetTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="media"
      className="reg-folha"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button
            type="button"
            className="btn-primario"
            disabled={
              !umaValida(uma) ||
              !regraSaidaValida(opcoes.saida) ||
              (!!opcoes.apostas?.ativa && !apostasValidas(opcoes.apostas))
            }
            onClick={() => aoSalvar(conjunto, rascunho, opcoes)}
          >
            {t('players.save')}
          </button>
        </div>
      }
    >
      <div className="reg-folha-corpo" {...propsToque}>
        {opcoes.apostas && (
          <CamposApostas
            apostas={opcoes.apostas}
            aoMudar={(apostas) => setOpcoes({ ...opcoes, apostas })}
            base={{ pontosPartida, pontosRetorno, ...umaDoPrimeiroEQuarto(uma), oka: calcularOka(rascunho) / 1000 }}
          />
        )}
        <div className="cfg-campo">
          <span className="cfg-campo-rotulo">{t('tableConfig.gameType')}</span>
          <BotoesOpcao<OpcoesPartidaRegistro['tipoPartida']>
            rotulo={t('tableConfig.gameType')}
            valor={opcoes.tipoPartida}
            aoEscolher={(tipoPartida) => setOpcoes({ ...opcoes, tipoPartida })}
            opcoes={[
              { valor: 'hanchan', rotulo: t('tableConfig.gameHanchan') },
              { valor: 'leste', rotulo: t('tableConfig.gameEast') },
            ]}
          />
        </div>
        {opcoes.ordemVentos !== undefined && (
          <div className="cfg-campo">
            <span className="cfg-campo-rotulo">{t('match.manual.windOrder')}</span>
            <BotoesOpcao<'sim' | 'nao'>
              rotulo={t('match.manual.windOrder')}
              valor={opcoes.ordemVentos ? 'sim' : 'nao'}
              aoEscolher={(valor) => setOpcoes({ ...opcoes, ordemVentos: valor === 'sim' })}
              opcoes={[
                { valor: 'sim', rotulo: t('match.manual.windOrderYes') },
                { valor: 'nao', rotulo: t('match.manual.windOrderNo') },
              ]}
            />
            <p className="cfg-ajuda">{t('match.manual.windOrderHelp')}</p>
          </div>
        )}
        <div className="cfg-campo reg-regras">
          <span className="cfg-campo-rotulo">
            {t('tableConfig.preset')}
            <AjudaCampo rotulo={t('tableConfig.preset')}>
              <AjudaConjuntos />
            </AjudaCampo>
          </span>
          {/* Personalizado não é botão: nenhum fica marcado quando os valores são outros. */}
          <BotoesOpcao<ConjuntoRegistro>
            rotulo={t('tableConfig.preset')}
            valor={conjunto}
            aoEscolher={escolher}
            className="reg-conjuntos"
            opcoes={PRESETS_REGISTRO.map((id) => ({
              valor: id,
              rotulo: t(`match.manual.rulesets.${id}`),
            }))}
          />
          {conjunto === 'personalizado' && (
            <p className="cfg-ajuda reg-personalizado">{t('match.manual.customNote')}</p>
          )}
        </div>

        <div className="cfg-duas-colunas">
          <label className="cfg-campo">
            <span>{t('tableConfig.startPoints')}</span>
            <CampoInteiro
              rotulo={t('tableConfig.startPoints')}
              valor={pontosPartida}
              negativo={false}
              // Sem oka, o retorno acompanha a partida.
              aoMudar={(novo) =>
                mudar({
                  pontosPartida: novo,
                  ...(pontosRetorno <= pontosPartida ? { pontosRetorno: novo } : {}),
                })
              }
            />
          </label>
          {pontosRetorno > pontosPartida && (
            <label className="cfg-campo">
              <span>{t('tableConfig.returnPoints')}</span>
              <CampoInteiro
                rotulo={t('tableConfig.returnPoints')}
                valor={pontosRetorno}
                negativo={false}
                aoMudar={(novo) => mudar({ pontosRetorno: novo })}
              />
            </label>
          )}
        </div>
        <EscolhaOka
          pontosPartida={pontosPartida}
          pontosRetorno={pontosRetorno}
          aoMudarRetorno={(novo) => mudar({ pontosRetorno: novo })}
        />
        <CampoUma
          // Trocar de preset troca a uma por fora: o campo recomeça com ela.
          key={tocado}
          valor={uma}
          aoMudar={(novo) => mudar({ uma: novo })}
          pontosRetorno={pontosRetorno}
          pontosAtuais={pontosAtuais}
        />
        <CampoTobi tobi={rascunho.tobi} aoMudar={(tobi) => mudar({ tobi })} />
        <CamposSaida regra={opcoes.saida} aoMudar={(saida) => setOpcoes({ ...opcoes, saida })} />
      </div>
    </Modal>
  )
}
