import { useCallback, useState } from 'react'
import AjudaCampo from '@/compartilhado/interface/componentes/AjudaCampo'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { armazenamentoLocal } from '@/compartilhado/persistencia/armazenamento'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import {
  ajustarHonba,
  mudarJogadores,
  proximoDealer,
  repetirDealer,
  SIMPLES_INICIAL,
  type EstadoSimples,
} from '../../logica/centerpieceSimples'
import { numerosDaParede } from '../../logica/dados'
import {
  CADEIRAS,
  CHAVE_VENTO,
  KANJI_VENTO,
  ventoDaCadeira,
  type Cadeira,
} from '../../logica/partida'
import { carregarSimples, salvarSimples } from '../../persistencia/repositorioPartidas'
import { OPCOES_TIMER_VEZ } from '../../logica/configMesa'
import { vezInicial, type EstadoVez } from '../../logica/vez'
import AnelTimer from '../componentes/AnelTimer'
import BotoesOpcao from '../componentes/BotoesOpcao'
import CenaMesa from '../componentes/CenaMesa'
import JogarDados from '../componentes/JogarDados'
import { useRelogioVez } from '../hooks/useTimerVez'
import { useGiroDaMesa } from '../hooks/useGiroDaMesa'
import MesaQuadrada from '../componentes/MesaQuadrada'
import MesaTriangular from '../componentes/MesaTriangular'
import { ModalConfirmacao } from '../componentes/ModaisPartida'
import RecursosDaMesa from '../componentes/RecursosDaMesa'

/**
 * Só o centro da mesa, para deixar no meio da mesa e ir girando o celular: tocar
 * nela abre as ações. Abre direto, sem jogadores, e lembra o estado se o app fechar.
 * É a tela do botão Centerpiece da barra, então não tem seta de voltar. No modo
 * Chinês é a mesma mesa, sem honba e sempre com 4 jogadores.
 */
export default function CenterpieceSimples({
  aoAbrirSorteador,
  aoAbrirCalculo,
  abrirDados = false,
}: {
  aoAbrirSorteador: (jogadores: 3 | 4) => void
  aoAbrirCalculo: (calculo: 'mao' | 'hanFu' | 'mpsz') => void
  /** Subitem Dados do menu: os dados rolam por cima da mesa, sem abrir as ações. */
  abrirDados?: boolean
}) {
  const { t } = useI18n()
  const { modo, isChines } = useModoJogo()
  const temHonba = !isChines
  const [estado, setEstado] = useState<EstadoSimples>(() => carregarSimples(armazenamentoLocal, modo))
  const [confirmando, setConfirmando] = useState(false)
  const [acoesAbertas, setAcoesAbertas] = useState(false)
  const [dadosDoMenu, setDadosDoMenu] = useState(abrirDados)

  // Lado que caiu nos dados; a mão seguinte começa sem destaque.
  const [ladoSorteado, setLadoSorteado] = useState<Cadeira | null>(null)

  const giro = useGiroDaMesa()
  const jogadores = estado.jogadores ?? 4
  const sanma = jogadores === 3
  const rodada = `${KANJI_VENTO[estado.rodadaVento]}${estado.rodadaNumero}${temHonba ? ` 本${estado.honba}` : ''}`
  // Timer desligado: o domo mostra só a rodada, em destaque.
  const rodadaNoDomo = (
    <>
      <span className="mesa-domo-rodada" aria-live="polite">
        {KANJI_VENTO[estado.rodadaVento]}
        {estado.rodadaNumero}
      </span>
      {temHonba && <span className="mesa-domo-info">本{estado.honba}</span>}
    </>
  )

  // A vez não é salva: ao voltar para a mesa, o timer espera o primeiro toque.
  const [vez, setVez] = useState<EstadoVez>(() => vezInicial(estado.cadeiraDealer, estado.timerVez))
  const atualizarVez = useCallback((transformar: (atual: EstadoVez) => EstadoVez) => setVez(transformar), [])
  const timer = useRelogioVez(vez, estado.timerVez, atualizarVez, confirmando || dadosDoMenu)
  // As ações pausam por conta própria: o Pausar de dentro delas não pode ser desfeito ao fechar.
  const [retomarAoFechar, setRetomarAoFechar] = useState(false)

  /** `novaMao`: renchan, quando só o honba muda mas a mão recomeça. */
  const mudar = (proximo: EstadoSimples, novaMao = false) => {
    if (proximo.cadeiraDealer !== estado.cadeiraDealer || proximo.rodadaNumero !== estado.rodadaNumero) {
      setLadoSorteado(null)
    }
    // Mão nova ou outro tempo: a vez volta para o dealer, esperando o toque. Corrigir
    // o honba com − e + não mexe na vez.
    if (
      novaMao ||
      proximo.cadeiraDealer !== estado.cadeiraDealer ||
      proximo.rodadaNumero !== estado.rodadaNumero ||
      proximo.rodadaVento !== estado.rodadaVento ||
      proximo.timerVez !== estado.timerVez
    ) {
      setVez(vezInicial(proximo.cadeiraDealer, proximo.timerVez))
      setRetomarAoFechar(false)
    }
    setEstado(proximo)
    salvarSimples(armazenamentoLocal, proximo, modo)
  }

  const fecharAcoes = (retomar = retomarAoFechar) => {
    setAcoesAbertas(false)
    setRetomarAoFechar(false)
    if (retomar) timer.alternarPausa()
  }

  const abrirAcoes = () => {
    setAcoesAbertas(true)
    if (timer.contando) {
      timer.alternarPausa()
      setRetomarAoFechar(true)
    }

  }

  // O timer fica no centro, sem dono: Pon, Chi e Kan pulam jogadores, então ele
  // não tenta adivinhar de quem é a vez. Quem vai jogar toca na placa à sua frente
  // e o tempo recomeça cheio; o centro e o resto da mesa abrem as ações.
  const domoMesa = timer.ligado ? (
    <AnelTimer className="mesa-timer--domo" segundos={timer.segundos} fracao={timer.fracao} esgotado={timer.esgotado}>
      <span className="mesa-domo-segundos" aria-hidden="true">
        {timer.segundos}
      </span>
      <span className="mesa-domo-info" aria-live="polite">
        {rodada}
      </span>
    </AnelTimer>
  ) : (
    rodadaNoDomo
  )

  const placaDaCadeira = (cadeira: Cadeira) => {
    const vento = ventoDaCadeira(cadeira, estado.cadeiraDealer, jogadores)
    const numeros = numerosDaParede((cadeira - estado.cadeiraDealer + jogadores) % jogadores, jogadores).join(' · ')
    const classe = `mesa-placa mesa-placa--simples${vento === 'leste' ? ' mesa-placa--dealer' : ''}${
      ladoSorteado === cadeira ? ' mesa-placa--sorteada' : ''
    }`
    const descricao = `${t(CHAVE_VENTO[vento])}: ${numeros}`
    const ventoNaPlaca = (
      <span className="mesa-placa-simples-vento" aria-hidden="true">
        <strong className={`mesa-led-vento--${vento}`}>{KANJI_VENTO[vento]}</strong>
        <small>{numeros}</small>
      </span>
    )
    return timer.ligado ? (
      <button
        type="button"
        className={`${classe} mesa-placa--botao`}
        aria-label={`${KANJI_VENTO[vento]} ${numeros}, ${t(CHAVE_VENTO[vento])}. ${t(vez.comecou ? 'match.simple.timerPass' : 'match.simple.timerStart')}`}
        onClick={(evento) => {
          evento.stopPropagation()
          timer.reiniciar()
        }}
      >
        {ventoNaPlaca}
      </button>
    ) : (
      <div className={classe} role="img" aria-label={descricao}>
        {ventoNaPlaca}
      </div>
    )
  }

  return (
    <section
      className="mesa-tela mesa-tela--simples mesa-tela--fundo-tocavel"
      // Tocar no fundo vazio (fora da mesa e dos botões) também abre as ações. Só o
      // próprio fundo, para não abrir duas vezes. Com propaganda ativa na tela, o
      // fundo deixa de abrir, para um toque perto do anúncio não virar clique errado.
      onClick={(evento) => {
        const alvo = evento.target as HTMLElement
        const fundo =
          alvo === evento.currentTarget ||
          alvo.classList.contains('mesa-centro-tela') ||
          alvo.classList.contains('mesa-tri')
        const temAnuncio = !!evento.currentTarget.querySelector('.ad-slot:not(.ad-slot-inativo)')
        if (fundo && !temAnuncio) abrirAcoes()
      }}
    >
      <TituloTela titulo={t('match.simple.title')} acoes={<BotaoConfiguracoes />} />
      <RecursosDaMesa />

      <div className="mesa-simples-ajuda">
        <AjudaCampo rotulo={t('match.simple.title')}>
          <div className="cfg-ajuda-texto ajuda-simples">
            <p>{t('match.simple.guide.intro')}</p>
            <h4>{t('match.simple.guide.timerTitle')}</h4>
            <p>{t('match.simple.guide.timer')}</p>
            <CenaMesa nome="timer" />
            <h4>{t('match.simple.guide.actionsTitle')}</h4>
            <p>{t('match.simple.guide.actions')}</p>
            <h4>{t('match.simple.guide.dealerTitle')}</h4>
            <p>{t('match.simple.guide.dealer')}</p>
            <CenaMesa nome="acoes" />
            {temHonba && (
              <>
                <h4>{t('match.simple.guide.honbaTitle')}</h4>
                <p>{t('match.simple.guide.honba')}</p>
                <CenaMesa nome="honba" />
              </>
            )}
            <h4>{t('match.simple.guide.screenTitle')}</h4>
            <p>{t('match.simple.guide.screen')}</p>
          </div>
        </AjudaCampo>
      </div>

      <div className="mesa-centro-tela">
        {sanma ? (
          <MesaTriangular cadeiraDealer={estado.cadeiraDealer} giro={giro} aoTocarMesa={abrirAcoes} domo={domoMesa} placa={placaDaCadeira} />
        ) : (
          <MesaQuadrada
            cadeiraDealer={estado.cadeiraDealer}
            cadeiras={CADEIRAS}
            giro={giro}
            aoTocarMesa={abrirAcoes}
            domo={domoMesa}
            lado={(cadeira) => ({ placa: placaDaCadeira(cadeira) })}
          />
        )}
      </div>

      {/* Embaixo, para não concorrer com o ?. O toque passa por ela e abre o menu, como no fundo. */}
      <div className={`mesa-simples-dica${giro === 270 ? ' mesa-simples-dica--invertida' : ''}`}>
        <p>
          <i className="fas fa-hand-pointer" aria-hidden="true" />
          <span>{t('match.simple.hint')}</span>
        </p>
        {timer.ligado && (
          <p>
            <i className="fas fa-stopwatch" aria-hidden="true" />
            <span>{t('match.simple.hintTimer')}</span>
          </p>
        )}
      </div>

      {acoesAbertas && (
        <Modal
          titulo={t('tableConfig.indexTable')}
          aoFechar={() => fecharAcoes()}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
          fechaParaOLado
        >
          {/* Jogadores primeiro, à parte das ações: trocar recomeça a mesa do 東1. No Chinês são sempre 4. */}
          {!isChines && (
            <section className="mesa-simples-acoes mesa-simples-bloco mesa-simples-bloco--primeiro" aria-labelledby="mesa-simples-jogadores">
              <h3 id="mesa-simples-jogadores" className="mesa-simples-bloco-titulo">
                {t('sanma.jogadoresTitulo')}
              </h3>
              <BotoesOpcao<3 | 4>
                rotulo={t('sanma.jogadoresTitulo')}
                valor={jogadores}
                aoEscolher={(quantos) => mudar(mudarJogadores(estado, quantos))}
                opcoes={[
                  { valor: 4, rotulo: t('sanma.variante4') },
                  { valor: 3, rotulo: t('sanma.variante3') },
                ]}
              />
            </section>
          )}

          <section
            className={`mesa-simples-acoes mesa-simples-bloco${isChines ? ' mesa-simples-bloco--primeiro' : ''}`}
            aria-labelledby="mesa-simples-mesa"
          >
            <h3 id="mesa-simples-mesa" className="mesa-simples-bloco-titulo">
              {t('match.simple.actions')}
            </h3>
            {timer.ligado && vez.comecou && (
              <button
                type="button"
                className="mesa-btn-secundario"
                onClick={() => fecharAcoes(!retomarAoFechar)}
              >
                <i className={`fas ${retomarAoFechar ? 'fa-pause' : 'fa-play'}`} aria-hidden="true" />{' '}
                {t(retomarAoFechar ? 'match.timer.pause' : 'match.timer.resume')}
              </button>
            )}
            <button
              type="button"
              className="mesa-btn-principal"
              onClick={() => {
                mudar(proximoDealer(estado))
                fecharAcoes(false)
              }}
            >
              <i className="fas fa-forward" aria-hidden="true" /> {t('match.simple.nextRound')}
            </button>
            {/* Um controle só: o + é o renchan (a mão recomeça) e o − corrige um toque a mais. */}
            {temHonba && (
              <div className="mesa-honba mesa-honba--acoes" role="group" aria-label={t('calculator.honba')}>
                <span className="mesa-honba-rotulo">
                  <i className="fas fa-repeat" aria-hidden="true" /> {t('match.simple.honba')}
                </span>
                <div className="mesa-honba-controle">
                  <button
                    type="button"
                    className="mesa-honba-botao"
                    aria-label={t('match.simple.honbaMinus')}
                    disabled={estado.honba === 0}
                    onClick={() => mudar(ajustarHonba(estado, -1))}
                  >
                    <i className="fas fa-minus" aria-hidden="true" />
                  </button>
                  <span className="mesa-honba-valor" aria-live="polite">
                    {estado.honba}
                    <small aria-hidden="true">本</small>
                  </span>
                  <button
                    type="button"
                    className="mesa-honba-botao"
                    aria-label={t('match.simple.honbaPlus')}
                    onClick={() => mudar(repetirDealer(estado), true)}
                  >
                    <i className="fas fa-plus" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
            <button type="button" className="mesa-btn-secundario" onClick={() => setConfirmando(true)}>
              <i className="fas fa-rotate-left" aria-hidden="true" /> {t('match.simple.restart')}
            </button>
            <BotoesOpcao
              rotulo={t('tableConfig.turnTimer')}
              valor={estado.timerVez}
              aoEscolher={(timerVez) => mudar({ ...estado, timerVez })}
              opcoes={OPCOES_TIMER_VEZ.map((segundos) => ({
                valor: segundos,
                rotulo: t(`tableConfig.timer${segundos}`),
              }))}
            />
          </section>

          {/* Sortear: os dados (de onde abre o muro) e o Sorteador de Ventos (os assentos). */}
          <section className="mesa-simples-acoes mesa-simples-bloco" aria-labelledby="mesa-simples-sortear">
            <h3 id="mesa-simples-sortear" className="mesa-simples-bloco-titulo">
              {t('match.simple.drawSection')}
            </h3>
            <JogarDados
              cadeiraDealer={estado.cadeiraDealer}
              className="mesa-btn-secundario"
              aoSortear={setLadoSorteado}
              jogadores={jogadores}
            />
            <button type="button" className="mesa-btn-secundario" onClick={() => aoAbrirSorteador(jogadores)}>
              <i className="fas fa-shuffle" aria-hidden="true" /> {t('match.simple.windDraw')}
            </button>
          </section>

          {/* Segundo bloco da mesma janela: atalhos para calcular a mão. */}
          <section className="mesa-simples-acoes mesa-simples-bloco" aria-labelledby="mesa-simples-calcular">
            <h3 id="mesa-simples-calcular" className="mesa-simples-bloco-titulo">
              {t('match.simple.calculate')}
            </h3>
            <button type="button" className="mesa-btn-secundario" onClick={() => aoAbrirCalculo('mao')}>
              <i className="fas fa-calculator" aria-hidden="true" /> {t('menu.handCalculator')}
            </button>
            {/* O MCR não tem fu. */}
            {!isChines && (
              <button type="button" className="mesa-btn-secundario" onClick={() => aoAbrirCalculo('hanFu')}>
                <i className="fas fa-table-cells" aria-hidden="true" /> {t('menu.quickCalculator')}
              </button>
            )}
            <button type="button" className="mesa-btn-secundario" onClick={() => aoAbrirCalculo('mpsz')}>
              <i className="fas fa-keyboard" aria-hidden="true" /> {t('match.simple.calcMpsz')}
            </button>
          </section>
        </Modal>
      )}

      {dadosDoMenu && (
        <JogarDados
          cadeiraDealer={estado.cadeiraDealer}
          aoSortear={setLadoSorteado}
          jogadores={jogadores}
          abertoAoMontar
          aoMudarAberto={(aberto) => setDadosDoMenu(aberto)}
        />
      )}

      {confirmando && (
        <ModalConfirmacao
          titulo={t('match.simple.restart')}
          texto={t('match.simple.restartHelp')}
          rotuloConfirmar={t('match.simple.restart')}
          aoFechar={() => setConfirmando(false)}
          aoConfirmar={() => {
            mudar({ ...SIMPLES_INICIAL, timerVez: estado.timerVez })
            setConfirmando(false)
            fecharAcoes(false)
          }}
        />
      )}
    </section>
  )
}
