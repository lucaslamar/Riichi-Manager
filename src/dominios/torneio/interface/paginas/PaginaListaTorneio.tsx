import { useMemo, useRef, useState, type ClipboardEvent, type CSSProperties } from 'react'
import { gerarId } from '@/compartilhado/adaptadores/identificador'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { manterLinhaVisivel } from '@/compartilhado/interface/hooks/linhaVisivel'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import { IconeMenu } from '@/compartilhado/interface/layout/IconeMenu'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import FolhaCadastrados from '@/dominios/centerpiece/interface/componentes/FolhaCadastrados'
import { ModalConfirmacao } from '@/dominios/centerpiece/interface/componentes/ModaisPartida'
import { useAviso } from '@/dominios/centerpiece/interface/hooks/useAviso'
import {
  acrescentarNomes,
  jogadorDaLinha,
  linhasDoTexto,
  sugestoesParaLinha,
} from '@/dominios/centerpiece/logica/listaClube'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { nomeExibido, partesDoNome, type Jogador } from '@/dominios/jogadores/logica/jogadores'
import { rodadasIniciais } from '../../logica/formatos'
import { formatoValido } from '../../logica/configuracao'
import { analisarLista, entradasDoTorneio, limparColagem, type StatusLista } from '../../logica/listaTorneio'
import FolhaImportar from '../componentes/FolhaImportar'
import FolhaListasSalvas from '../componentes/FolhaListasSalvas'
import { historicoDaTemporada } from '../../logica/temporada'
import { usePartidasDoTorneio } from '../hooks/usePartidasDoTorneio'
import { comRegrasDoFormato, iniciarTorneio, jogadoresPorMesa } from '../../logica/torneio'
import type { Torneio } from '../../logica/tipos'
import ConfigTorneioSheet from '../componentes/ConfigTorneioSheet'
import { useTorneios } from '../hooks/useTorneios'
import '@/dominios/centerpiece/interface/clube.css'
import '../torneio.css'

/** Altura de cada linha da folha, a mesma da Lista do clube. */
const ALTURA_LINHA = 48
const LINHAS_DE_FOLGA = 1

/**
 * Lista do torneio em estilo bloco de notas: um nome por linha. Sem foco ao abrir
 * (o teclado só sobe quando a pessoa toca na folha) e com o rascunho salvo a cada letra.
 */
export default function PaginaListaTorneio({
  torneio,
  aoVoltar,
  aoSortear,
  aoImportado,
  aoAbrirTorneio,
}: {
  torneio: Torneio
  aoVoltar: () => void
  aoSortear: () => void
  /** Torneio que chegou de outro aparelho: abre no lugar deste rascunho. */
  aoImportado: (torneioId: string) => void
  /** Abre outro torneio (o selo do que está em jogo). */
  aoAbrirTorneio?: (torneioId: string) => void
}) {
  const { t, numero } = useI18n()
  const { jogadores, adicionar } = useJogadores()
  const { lista, listas, definirLista, guardarLista, excluirLista, salvar, excluir, torneios } = useTorneios()
  /** Torneio em jogo, para continuar dele sem sair da criação deste. */
  const emJogo = [...torneios]
    .filter((item) => item.status === 'em_andamento' && !item.transferidoEm && item.id !== torneio.id)
    .sort((um, outro) => outro.atualizadoEm.localeCompare(um.atualizadoEm))[0]
  const { aviso, mostrar } = useAviso()
  const { partidas } = usePartidasDoTorneio()
  const raiz = useRef<HTMLElement | null>(null)
  const campo = useRef<HTMLTextAreaElement | null>(null)

  const [linhaAtual, setLinhaAtual] = useState<number | null>(null)
  const [memoria, setMemoria] = useState(false)
  const [cadastrados, setCadastrados] = useState(false)
  const [limpando, setLimpando] = useState(false)
  const [importando, setImportando] = useState(false)
  const [configurando, setConfigurando] = useState(false)
  const [renomeando, setRenomeando] = useState(false)

  const linhas = useMemo(() => linhasDoTexto(lista), [lista])
  const porMesa = jogadoresPorMesa(torneio)
  const analise = useMemo(() => analisarLista(lista, jogadores, porMesa), [lista, jogadores, porMesa])
  /** Um corte do Eliminatório maior que a lista também segura o sorteio. */
  const formatoOk = formatoValido(torneio.formato, analise.jogadores, porMesa)
  const podeSortear = analise.podeSortear && formatoOk
  // PC com mouse: caderno com margem numerada e painel lateral (abaixo de 1024px nada muda).
  const noPc = useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
  // A prévia sempre mostra ao menos a Mesa 1, mesmo com a lista vazia.
  const mesasPrevistas = Math.max(1, Math.ceil(analise.jogadores / porMesa))
  // PC: o "Cadastrar" só aparece na linha do cursor ou na que está sob o mouse.
  const [linhaSobMouse, setLinhaSobMouse] = useState<number | null>(null)
  const vinculos = useMemo(() => linhas.map((linha) => jogadorDaLinha(jogadores, linha)), [linhas, jogadores])
  const idsNaLista = useMemo(
    () => new Set(vinculos.flatMap((jogador) => (jogador ? [jogador.id] : []))),
    [vinculos],
  )
  const sugestoes =
    linhaAtual === null ? [] : sugestoesParaLinha(jogadores, linhas[linhaAtual] ?? '', idsNaLista)

  const acompanharCursor = () => {
    const elemento = campo.current
    if (!elemento) return
    const linha = elemento.value.slice(0, elemento.selectionStart).split('\n').length - 1
    setLinhaAtual(linha)
    // A linha em edição fica acima da barra (que sobe com o teclado).
    manterLinhaVisivel(elemento, linha, ALTURA_LINHA)
  }

  /** Colar do WhatsApp: números e marcadores saem, cada nome numa linha. */
  const colar = (evento: ClipboardEvent<HTMLTextAreaElement>) => {
    const colado = evento.clipboardData.getData('text')
    if (!colado.includes('\n') && !/^\s*(\d|[-–—•·*])/.test(colado)) return
    evento.preventDefault()
    const elemento = evento.currentTarget
    const antes = lista.slice(0, elemento.selectionStart)
    const depois = lista.slice(elemento.selectionEnd)
    const limpo = limparColagem(colado)
    const separadorAntes = antes && !antes.endsWith('\n') ? '\n' : ''
    const separadorDepois = depois && !depois.startsWith('\n') ? '\n' : ''
    definirLista(`${antes}${separadorAntes}${limpo}${separadorDepois}${depois}`)
  }

  const usarSugestao = (jogador: Jogador) => {
    if (linhaAtual === null) return
    const novas = lista.split(/\r?\n/)
    novas[linhaAtual] = nomeExibido(jogador)
    definirLista(novas.join('\n'))
    const fim = novas.slice(0, linhaAtual + 1).join('\n').length
    requestAnimationFrame(() => {
      campo.current?.focus()
      campo.current?.setSelectionRange(fim, fim)
      setLinhaAtual(linhaAtual)
    })
  }

  /** Nomes que ainda não estão no cadastro (sem os repetidos). */
  const nomesNovos = linhas.filter((linha, indice) => linha && !vinculos[indice] && !analise.repetidas.has(indice))
  const cadastrarTodos = () => {
    for (const nome of nomesNovos) adicionar({ nome })
    mostrar(t('match.club.registeredAll', { count: nomesNovos.length }))
  }

  const cadastrar = (nome: string) => {
    const resultado = adicionar({ nome })
    mostrar(
      resultado.ok
        ? t('match.club.registered', { name: nome })
        : t(resultado.erro === 'nomeDuplicado' ? 'players.errorDuplicateName' : 'players.errorEmptyName'),
    )
  }

  const sortear = () => {
    if (!podeSortear) return
    const agora = new Date().toISOString()
    // Ninguém é cadastrado sozinho: quem não está no cadastro entra como convidado.
    const { ids, convidados } = entradasDoTorneio(analise.nomes, jogadores, gerarId)
    const nomes = Object.fromEntries(ids.map((id, indice) => [id, analise.nomes[indice]]))
    const pronto = comRegrasDoFormato({ ...torneio, convidados, nomes })
    const temporada = historicoDaTemporada(pronto, torneios, partidas)
    salvar(iniciarTorneio(pronto, ids, rodadasIniciais(pronto, ids, agora, temporada), agora))
    aoSortear()
  }

  const totalDeLinhas = Math.max(linhas.length + LINHAS_DE_FOLGA, 4)
  const estiloFolha = { '--clb-linha': `${ALTURA_LINHA}px`, '--clb-linhas': totalDeLinhas } as CSSProperties

  return (
    <section
      ref={raiz}
      className="clb-lista trn-lista"
      // Folha curta: tocar no vazio abaixo dos nomes leva o cursor para o fim da lista.
      onClick={(evento) => {
        if (evento.target !== evento.currentTarget) return
        const elemento = campo.current
        if (!elemento) return
        elemento.focus()
        elemento.setSelectionRange(elemento.value.length, elemento.value.length)
      }}
    >
      <TituloTela
        titulo={
          <button
            type="button"
            className="trn-titulo-editavel"
            aria-label={t('tournament.list.rename', { name: torneio.nome })}
            onClick={() => setRenomeando(true)}
          >
            <span>{torneio.nome}</span>
            <i className="fas fa-pen" aria-hidden="true" />
          </button>
        }
        aoVoltar={aoVoltar}
        acoes={
          <span className="clb-acoes-titulo">
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('tournament.import.menu')}
              title={t('tournament.import.menu')}
              onClick={() => setImportando(true)}
            >
              <i className="fas fa-file-import" aria-hidden="true" />
            </button>
            <BotaoConfiguracoes />
          </span>
        }
      />

      {/* No PC o atalho do torneio em jogo fica no painel. */}
      {emJogo && aoAbrirTorneio && !noPc && (
        <button
          type="button"
          className="trn-selo-em-jogo"
          aria-label={t('match.types.openTournamentFormat', {
            name: emJogo.nome,
            format: t(`tournament.formatsShort.${emJogo.formato.tipo}`),
          })}
          onClick={() => aoAbrirTorneio(emJogo.id)}
        >
          <i className="fas fa-circle-play" aria-hidden="true" />
          <span>{emJogo.nome}</span>
          <small>{t(`tournament.formatsShort.${emJogo.formato.tipo}`)}</small>
          <small>{t('match.types.inProgressTag')}</small>
        </button>
      )}

      {noPc && (
        <div className="trn-editor-topo">
          <h2>{t('players.title')}</h2>
          {nomesNovos.length > 0 && (
            <button type="button" className="trn-botao-texto" onClick={cadastrarTodos}>
              <i className="fas fa-user-plus" aria-hidden="true" /> {t('match.club.registerAll', { count: nomesNovos.length })}
            </button>
          )}
          <button type="button" className="trn-botao-texto" onClick={() => setCadastrados(true)}>
            <i className="fas fa-address-book" aria-hidden="true" /> {t('tournament.list.import')}
          </button>
          <button
            type="button"
            className="cm-btn-icone"
            aria-label={t('tournament.list.clear')}
            title={t('tournament.list.clear')}
            disabled={!lista.trim()}
            onClick={() => setLimpando(true)}
          >
            <i className="fas fa-trash" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        className="clb-folha"
        style={estiloFolha}
        onMouseMove={
          noPc
            ? (evento) => {
                const topo = evento.currentTarget.getBoundingClientRect().top + 8
                setLinhaSobMouse(Math.floor((evento.clientY - topo) / ALTURA_LINHA))
              }
            : undefined
        }
        onMouseLeave={noPc ? () => setLinhaSobMouse(null) : undefined}
      >
        <ol className="clb-marcadores" aria-hidden="true">
          {linhas.map((linha, indice) => (
            <li key={indice}>
              {analise.repetidas.has(indice) ? (
                <span className="clb-marcador trn-marcador--repetido">
                  <i className="fas fa-clone" />
                </span>
              ) : vinculos[indice] ? (
                <span className="clb-marcador">
                  <i className="fas fa-user" />
                </span>
              ) : linha ? (
                <span className="clb-marcador clb-marcador--convidado" title={t('match.club.guestShort')}>
                  <i className="far fa-user" />
                </span>
              ) : null}
            </li>
          ))}
        </ol>

        {/* Mesma fonte e posição do texto, só para sublinhar os repetidos em vermelho. */}
        <div className="trn-sublinhados" aria-hidden="true">
          {linhas.map((linha, indice) => (
            <div key={indice}>{analise.repetidas.has(indice) ? <span>{linha}</span> : ' '}</div>
          ))}
        </div>

        <textarea
          ref={campo}
          className="clb-campo trn-campo-lista"
          value={lista}
          rows={totalDeLinhas}
          wrap="off"
          spellCheck={false}
          autoCapitalize="words"
          autoComplete="off"
          enterKeyHint="next"
          placeholder={t('tournament.list.placeholder')}
          aria-label={t('tournament.list.editorLabel')}
          aria-describedby="trn-status"
          onChange={(evento) => {
            definirLista(evento.target.value)
            acompanharCursor()
          }}
          onPaste={colar}
          onSelect={acompanharCursor}
          onFocus={acompanharCursor}
          onBlur={() => setLinhaAtual(null)}
        />

        {/* Como no Encontro do clube: quem não está no cadastro joga como convidado, e
            "Cadastrar" na linha é opcional, sem tirar o foco do texto. */}
        <div className="clb-acoes-linhas">
          {linhas.map((linha, indice) =>
            linha &&
            !vinculos[indice] &&
            !analise.repetidas.has(indice) &&
            (!noPc || indice === linhaAtual || indice === linhaSobMouse) ? (
              <button
                key={`${indice}-${linha}`}
                type="button"
                className="clb-cadastrar"
                style={{ top: indice * ALTURA_LINHA }}
                aria-label={t('match.club.registerNamed', { name: linha })}
                onPointerDown={(evento) => evento.preventDefault()}
                onClick={() => cadastrar(linha)}
              >
                {t('match.club.register')}
              </button>
            ) : null,
          )}
        </div>

        {sugestoes.length > 0 && linhaAtual !== null && (
          <ul
            className="clb-sugestoes"
            style={{ top: (linhaAtual + 1) * ALTURA_LINHA }}
            aria-label={t('match.club.suggestions')}
          >
            {sugestoes.map((jogador) => (
              <li key={jogador.id}>
                <button
                  type="button"
                  aria-label={t('match.club.suggestionLabel', { name: nomeExibido(jogador) })}
                  onPointerDown={(evento) => evento.preventDefault()}
                  onClick={() => usarSugestao(jogador)}
                >
                  <i className="fas fa-user" aria-hidden="true" />
                  <span>{nomeExibido(jogador)}</span>
                  {partesDoNome(jogador).apoio && nomeExibido(jogador) !== partesDoNome(jogador).apoio && (
                    <small>{partesDoNome(jogador).apoio}</small>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Painel lateral no PC. Abaixo de 1024px ele some do layout (display: contents) e fica só o rodapé. */}
      <aside className="trn-painel">
        {noPc && (
          <>
            {emJogo && aoAbrirTorneio && (
              <button
                type="button"
                className="trn-painel-em-jogo"
                aria-label={t('match.types.openTournamentFormat', {
                  name: emJogo.nome,
                  format: t(`tournament.formatsShort.${emJogo.formato.tipo}`),
                })}
                onClick={() => aoAbrirTorneio(emJogo.id)}
              >
                <i className="fas fa-circle-play" aria-hidden="true" />
                <span>
                  {t('match.types.inProgressTag')}: <strong>{emJogo.nome}</strong>
                </span>
                <i className="fas fa-chevron-right" aria-hidden="true" />
              </button>
            )}
            <div className="trn-painel-card">
              <div>
                <strong>{torneio.nome}</strong>
                <span className="trn-painel-chips">
                  <small>{t(`tournament.formatsShort.${torneio.formato.tipo}`)}</small>
                  <small>{t('tournament.list.statusDraft')}</small>
                </span>
              </div>
              <button
                type="button"
                className="cm-btn-icone"
                aria-label={t('tournament.list.settings')}
                title={t('tournament.list.settings')}
                onClick={() => setConfigurando(true)}
              >
                <i className="fas fa-gear" aria-hidden="true" />
              </button>
            </div>
            <div className="trn-painel-contadores" aria-hidden="true">
              <div>
                <strong>{numero(analise.jogadores)}</strong>
                <span>{t('players.title')}</span>
              </div>
              <div>
                <strong>{numero(analise.mesas)}</strong>
                <span>{t('tournament.list.tablesTile')}</span>
              </div>
            </div>
            {mesasPrevistas > 0 && (
              <ol className="trn-painel-previa" aria-hidden="true">
                {Array.from({ length: mesasPrevistas }, (_, indice) => {
                  const ocupados = Math.min(porMesa, analise.jogadores - indice * porMesa)
                  return (
                    <li key={indice}>
                      <span>{t('match.table.number', { number: indice + 1 })}</span>
                      <span className="trn-painel-slots">
                        {Array.from({ length: porMesa }, (_, lugar) => (
                          <i key={lugar} className={lugar < ocupados ? 'ocupado' : undefined} />
                        ))}
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
          </>
        )}
      <div className="ptd-rodape-fixo clb-rodape trn-rodape">
        <div className="trn-rodape-topo">
        <p id="trn-status" className="clb-contagem" aria-live="polite">
          <span className="clb-contadores">
            <span>
              <i className="fas fa-user" aria-hidden="true" />
              <strong aria-hidden="true">{numero(analise.jogadores)}</strong>
              <span className="sr-only">{t('match.club.players', { count: analise.jogadores })}</span>
            </span>
            <span className="clb-barra" aria-hidden="true" />
            <span>
              <IconeMenu icone="centerpiece" />
              <strong aria-hidden="true">{numero(analise.mesas)}</strong>
              <span className="sr-only">{t('match.club.tables', { count: analise.mesas })}</span>
            </span>
          </span>
          {analise.podeSortear && !formatoOk ? (
            <span className="clb-falta">
              {t(torneio.formato.tipo === 'temporada' ? 'tournament.list.pickSeason' : 'tournament.list.cutsTooBig')}
            </span>
          ) : (
            <TextoStatus
              status={analise.status}
              jogadores={analise.jogadores}
              mesas={analise.mesas}
              sanma={porMesa === 3}
            />
          )}
        </p>
        <span className="trn-rodape-icones">
          <button
            type="button"
            className="trn-adicionar-cadastro"
            aria-label={t('tournament.list.clear')}
            title={t('tournament.list.clear')}
            disabled={!lista.trim()}
            onClick={() => setLimpando(true)}
          >
            <i className="fas fa-trash" aria-hidden="true" />
          </button>
          {/* Configurações do torneio junto das ações da lista, antes do cadastro. */}
          <button
            type="button"
            className="trn-adicionar-cadastro"
            aria-label={t('tournament.list.settings')}
            title={t('tournament.list.settings')}
            onClick={() => setConfigurando(true)}
          >
            <i className="fas fa-sliders" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="trn-adicionar-cadastro"
            aria-label={t('tournament.list.import')}
            title={t('tournament.list.import')}
            onClick={() => setCadastrados(true)}
          >
            <i className="fas fa-address-book" aria-hidden="true" />
          </button>
          {/* Com o teclado aberto o Sortear some: a seta, como a de enviar do WhatsApp, sorteia. */}
          <button
            type="button"
            className="trn-adicionar-cadastro clb-enviar"
            aria-label={t('tournament.list.draw')}
            title={t('tournament.list.draw')}
            disabled={!podeSortear}
            onClick={sortear}
          >
            {/* Seta deitada, como a de enviar do WhatsApp (o avião do Font Awesome é inclinado). */}
            <svg className="clb-enviar-seta" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 20.5 21.5 12 3 3.5v6.6L15.5 12 3 13.9z" fill="currentColor" />
            </svg>
          </button>
        </span>
        </div>
        <button
          type="button"
          className="btn-primario ptd-btn-largo clb-sortear"
          aria-describedby="trn-status"
          disabled={!podeSortear}
          onClick={sortear}
        >
          <i className="fas fa-shuffle" aria-hidden="true" /> {t('tournament.list.draw')}
        </button>
      </div>
      </aside>

      {aviso && (
        <p className="ptd-aviso clb-aviso" role="status">
          {aviso}
        </p>
      )}

      {memoria && (
        <FolhaListasSalvas
          listas={listas}
          podeGuardar={analise.jogadores > 0}
          aoFechar={() => setMemoria(false)}
          aoGuardar={(nome) => {
            guardarLista(nome, analise.nomes.join('\n'))
            mostrar(t('tournament.list.saved', { name: nome }))
            setMemoria(false)
          }}
          aoCarregar={(salva) => {
            definirLista(salva.texto)
            mostrar(t('tournament.list.loaded', { name: salva.nome }))
            setMemoria(false)
          }}
          aoExcluir={(salva) => excluirLista(salva.id)}
        />
      )}

      {cadastrados && (
        <FolhaCadastrados
          idsNaLista={idsNaLista}
          // As listas salvas abrem por dentro do cadastro.
          aoAbrirListasSalvas={() => {
            setCadastrados(false)
            setMemoria(true)
          }}
          aoFechar={() => setCadastrados(false)}
          aoConfirmar={(escolhidos) => {
            definirLista(acrescentarNomes(lista, escolhidos.map(nomeExibido), jogadores).texto)
            setCadastrados(false)
          }}
          aoUsarNomes={(nomes) => {
            definirLista(acrescentarNomes(lista, nomes, jogadores).texto)
            setCadastrados(false)
          }}
        />
      )}

      {configurando && (
        <ConfigTorneioSheet
          torneio={torneio}
          jogadores={analise.jogadores}
          aoFechar={() => setConfigurando(false)}
          aoSalvar={(atualizado) => {
            salvar(atualizado)
            setConfigurando(false)
            mostrar(t('tournament.settings.saved'))
          }}
        />
      )}

      {renomeando && (
        <FolhaNome
          nome={torneio.nome}
          aoFechar={() => setRenomeando(false)}
          aoSalvar={(nome) => {
            salvar({ ...torneio, nome })
            setRenomeando(false)
          }}
        />
      )}

      {importando && (
        <FolhaImportar
          aoFechar={() => setImportando(false)}
          aoImportado={(torneioId) => {
            setImportando(false)
            // Rascunho vazio não serve para nada depois da importação.
            if (!lista.trim() && torneioId !== torneio.id) excluir(torneio.id)
            aoImportado(torneioId)
          }}
        />
      )}

      {limpando && (
        <ModalConfirmacao
          titulo={t('tournament.list.clearTitle')}
          texto={t('tournament.list.clearHelp')}
          rotuloConfirmar={t('tournament.list.clear')}
          perigo
          aoFechar={() => setLimpando(false)}
          aoConfirmar={() => {
            definirLista('')
            setLimpando(false)
          }}
        />
      )}
    </section>
  )
}

function TextoStatus({
  status,
  jogadores,
  mesas,
  sanma = false,
}: {
  status: StatusLista
  jogadores: number
  mesas: number
  /** Sanma: o aviso de mesa incompleta lembra que são mesas de 3. */
  sanma?: boolean
}) {
  const { t } = useI18n()
  if (status.tipo === 'pronta') {
    return (
      <span className="trn-status trn-status--ok">
        {t('tournament.list.ready', { players: jogadores, tables: mesas })}{' '}
        <i className="fas fa-check" aria-hidden="true" />
      </span>
    )
  }
  const texto =
    status.tipo === 'repetidos'
      ? t('tournament.list.duplicates', { count: status.quantidade })
      : status.tipo === 'primeiraMesa'
        ? t('tournament.list.firstTable', { count: status.faltam })
        : sanma
          ? `${t('sanma.jogadoresMultiplo3')} · ${t('tournament.list.nextTable', { count: status.faltam })}`
          : t('tournament.list.nextTable', { count: status.faltam })
  return <span className="clb-falta">{texto}</span>
}

/** Nome do torneio: aparece no título da Lista e das Mesas sorteadas. */
function FolhaNome({
  nome,
  aoFechar,
  aoSalvar,
}: {
  nome: string
  aoFechar: () => void
  aoSalvar: (nome: string) => void
}) {
  const { t } = useI18n()
  const [texto, setTexto] = useState(nome)
  const valido = texto.trim().length > 0
  return (
    <Modal
      titulo={t('tournament.settings.name')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button
            type="submit"
            form="trn-form-nome"
            className="btn-primario"
            disabled={!valido}
          >
            {t('tournament.settings.save')}
          </button>
        </div>
      }
    >
      <form
        id="trn-form-nome"
        onSubmit={(evento) => {
          evento.preventDefault()
          if (valido) aoSalvar(texto.trim())
        }}
      >
        <input
          className="trn-campo"
          value={texto}
          maxLength={60}
          aria-label={t('tournament.settings.name')}
          enterKeyHint="done"
          onChange={(evento) => setTexto(evento.target.value)}
        />
      </form>
    </Modal>
  )
}
