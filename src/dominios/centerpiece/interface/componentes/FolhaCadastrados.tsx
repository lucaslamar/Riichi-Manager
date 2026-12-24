import { useMemo, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import {
  buscarJogadores,
  nomeExibido,
  normalizarTexto,
  ordenarJogadores,
  partesDoNome,
  type Jogador,
} from '@/dominios/jogadores/logica/jogadores'
import { jogadorDaLinha } from '../../logica/listaClube'
import '../clube.css'

/** Folha inferior com o cadastro: busca e seleção de vários de uma vez. */
export default function FolhaCadastrados({
  idsNaLista,
  ultimoEncontro,
  aoAbrirListasSalvas,
  aoFechar,
  aoConfirmar,
  aoUsarNomes,
  aoAdicionar,
}: {
  idsNaLista: ReadonlySet<string>
  /** Nomes do encontro mais recente, para repetir a lista de uma vez. */
  ultimoEncontro?: { criadoEm: string; nomes: string[] }
  /** Abre as listas salvas (guardar ou carregar uma lista inteira). */
  aoAbrirListasSalvas?: () => void
  aoFechar: () => void
  aoConfirmar?: (jogadores: Jogador[]) => void
  aoUsarNomes?: (nomes: string[]) => void
  /**
   * Quem chegou depois do sorteio: a busca também adiciona convidado, e tudo sai junto
   * no Adicionar, os do cadastro e depois os convidados.
   */
  aoAdicionar?: (nomes: string[]) => void
}) {
  const { t, idioma } = useI18n()
  const { jogadores } = useJogadores()
  const [busca, setBusca] = useState('')
  const [escolhidos, setEscolhidos] = useState<string[]>([])
  const [convidados, setConvidados] = useState<string[]>([])
  const total = escolhidos.length + convidados.length

  const visiveis = useMemo(
    () =>
      ordenarJogadores(
        buscarJogadores(
          jogadores.filter((jogador) => !jogador.arquivado),
          busca,
        ),
        idioma,
      ),
    [jogadores, busca, idioma],
  )

  const convidado = busca.trim().replace(/\s+/g, ' ')
  const podeConvidar =
    !!aoAdicionar &&
    convidado !== '' &&
    !jogadorDaLinha(jogadores, convidado) &&
    !convidados.some((nome) => normalizarTexto(nome) === normalizarTexto(convidado))
  const convidar = () => {
    setConvidados((atuais) => [...atuais, convidado])
    setBusca('')
  }
  const textoDaBusca = t(aoAdicionar ? 'match.club.searchOrGuest' : 'players.search')

  const confirmar = () => {
    // Na ordem em que foram tocados, que é a ordem em que chegaram.
    const doCadastro = escolhidos.flatMap((id) => jogadores.find((jogador) => jogador.id === id) ?? [])
    if (aoAdicionar) aoAdicionar([...doCadastro.map(nomeExibido), ...convidados])
    else aoConfirmar?.(doCadastro)
  }

  const alternar = (id: string) =>
    setEscolhidos((atuais) => (atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id]))

  return (
    <Modal
      titulo={t(aoAdicionar ? 'match.club.addLate' : 'match.club.registeredTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="seletor-jogador clb-folha-cadastrados"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button
            type="button"
            className="btn-primario"
            disabled={total === 0}
            onClick={confirmar}
          >
            {t('match.club.addSelected', { count: total })}
          </button>
        </div>
      }
    >
      {aoAbrirListasSalvas && (
        <button type="button" className="clb-ultimo-encontro" onClick={aoAbrirListasSalvas}>
          <i className="fas fa-sd-card" aria-hidden="true" />
          <span className="clb-ultimo-encontro-texto">
            <strong>{t('tournament.list.memory')}</strong>
            <span className="ptd-apoio">{t('tournament.list.memoryHint')}</span>
          </span>
          <i className="fas fa-chevron-right clb-ultimo-encontro-acao" aria-hidden="true" />
        </button>
      )}
      {/* Atalho: a lista inteira do último encontro, convidados inclusive. */}
      {ultimoEncontro && ultimoEncontro.nomes.length > 0 && (
        <button type="button" className="clb-ultimo-encontro" onClick={() => aoUsarNomes?.(ultimoEncontro.nomes)}>
          <i className="fas fa-clock-rotate-left" aria-hidden="true" />
          <span className="clb-ultimo-encontro-texto">
            <strong>{t('match.club.lastDrawNames')}</strong>
            <span className="ptd-apoio">
              <time dateTime={ultimoEncontro.criadoEm}>
                {new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(
                  new Date(ultimoEncontro.criadoEm),
                )}
              </time>
              {' · '}
              {ultimoEncontro.nomes.join(', ')}
            </span>
          </span>
          <span className="clb-ultimo-encontro-acao">
            {t('match.club.useNames', { count: ultimoEncontro.nomes.length })}
          </span>
        </button>
      )}
      <input
        className="entrada-jogador"
        type="search"
        value={busca}
        placeholder={textoDaBusca}
        aria-label={textoDaBusca}
        autoComplete="off"
        onChange={(evento) => setBusca(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key !== 'Enter' || evento.nativeEvent.isComposing || !podeConvidar) return
          evento.preventDefault()
          convidar()
        }}
      />
      {podeConvidar && (
        <button type="button" className="clb-ultimo-encontro" onClick={convidar}>
          <i className="fas fa-user-plus" aria-hidden="true" />
          <span className="clb-ultimo-encontro-texto">
            <strong>{t('match.club.addGuest', { name: convidado })}</strong>
          </span>
        </button>
      )}
      {convidados.length > 0 && (
        <ul className="lista-seletor-jogador clb-lista-cadastrados">
          {convidados.map((nome) => (
            <li key={nome}>
              <label className="opcao-seletor-jogador clb-opcao">
                <input
                  type="checkbox"
                  aria-label={t('match.club.guest', { name: nome })}
                  checked
                  onChange={() => setConvidados((atuais) => atuais.filter((item) => item !== nome))}
                />
                <span className="dados-jogador">
                  <span className="nome-cadastro">{nome}</span>
                </span>
                <span className="selo-jogador">{t('match.club.guestShort')}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      {visiveis.length === 0 ? (
        <p className="vazio-jogadores">{busca ? t('players.noResults') : t('players.empty')}</p>
      ) : (
        <ul className="lista-seletor-jogador clb-lista-cadastrados">
          {visiveis.map((jogador) => {
            const naLista = idsNaLista.has(jogador.id)
            const marcado = naLista || escolhidos.includes(jogador.id)
            return (
              <li key={jogador.id}>
                <label className={`opcao-seletor-jogador clb-opcao${naLista ? ' clb-opcao--na-lista' : ''}`}>
                  <input
                    type="checkbox"
                    aria-label={nomeExibido(jogador)}
                    checked={marcado}
                    disabled={naLista}
                    onChange={() => alternar(jogador.id)}
                  />
                  <span className="dados-jogador">
                    <span className="nome-cadastro">
                      {partesDoNome(jogador).principal}
                      {jogador.clube && <small className="clube-jogador"> {jogador.clube}</small>}
                    </span>
                    {partesDoNome(jogador).apoio && (
                      <span className="apelido-jogador">{partesDoNome(jogador).apoio}</span>
                    )}
                  </span>
                  {naLista && <span className="selo-jogador">{t('match.club.alreadyInList')}</span>}
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}
