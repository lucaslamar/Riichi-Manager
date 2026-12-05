import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import {
  PLATAFORMAS,
  TAMANHO_MAXIMO_CONTA,
  type ContasOnline,
  type Plataforma,
} from '../../logica/contasOnline'
import { sugerirClubes, type DadosJogador, type ErroJogador } from '../../logica/jogadores'
import { useJogadores } from '../hooks/useJogadores'

const CHAVE_ERRO: Record<ErroJogador, string> = {
  nomeVazio: 'players.errorEmptyName',
  nomeDuplicado: 'players.errorDuplicateName',
}

interface PropsFormJogador {
  inicial?: DadosJogador
  aoSalvar: (dados: DadosJogador) => { ok: true } | { ok: false; erro: ErroJogador }
  aoCancelar: () => void
  /** O Perfil aceita nome vazio (fica o nome padrão) e mais curto. */
  nomeOpcional?: { tamanhoMaximo: number; padrao: string }
  /** Campo extra antes do Nome (no Perfil, o "Quem é você nas partidas?", que preenche o resto). */
  antesDoNome?: ReactNode
  /** No primeiro acesso ao Perfil: "Depois" e "Começar". */
  rotuloCancelar?: string
  rotuloSalvar?: string
}

/**
 * Nome, apelido, clube e os nicks nos sites, usado ao criar e ao editar um
 * jogador e no Perfil. Quem chama decide o que fazer ao salvar.
 */
export default function FormJogador({
  inicial,
  aoSalvar,
  aoCancelar,
  nomeOpcional,
  antesDoNome,
  rotuloCancelar,
  rotuloSalvar,
}: PropsFormJogador) {
  const { t } = useI18n()
  const { jogadores } = useJogadores()
  const id = useId()
  const nomeRef = useRef<HTMLInputElement | null>(null)
  const [nome, setNome] = useState(inicial?.nome ?? '')
  const [apelido, setApelido] = useState(inicial?.apelido ?? '')
  const [clube, setClube] = useState(inicial?.clube ?? '')
  const [contas, setContas] = useState<ContasOnline>(inicial?.contas ?? {})
  const [erro, setErro] = useState<ErroJogador | null>(null)

  // A modal foca o próprio diálogo ao abrir; o foco vem para o nome logo depois.
  useEffect(() => {
    const temporizador = window.setTimeout(() => nomeRef.current?.focus(), 0)
    return () => window.clearTimeout(temporizador)
  }, [])

  const sugestoes = sugerirClubes(jogadores, clube)
  const mudarConta = (plataforma: Plataforma, campo: 'nick' | 'id', valor: string) =>
    setContas((atuais) => ({ ...atuais, [plataforma]: { ...atuais[plataforma], [campo]: valor } }))

  /** Enter do teclado: vai para o próximo campo (o último salva, pelo form). */
  const irPara = (proximo: string) => (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key !== 'Enter' || evento.nativeEvent.isComposing) return
    evento.preventDefault()
    document.getElementById(proximo)?.focus()
  }

  const enviar = (evento: FormEvent) => {
    evento.preventDefault()
    const resultado = aoSalvar({ nome, apelido, clube, contas })
    if (!resultado.ok) setErro(resultado.erro)
  }

  return (
    <form className="form-jogador" onSubmit={enviar} noValidate>
      {antesDoNome}
      <label className="campo-jogador" htmlFor={`${id}-nome`}>
        {t('players.name')}
      </label>
      <input
        ref={nomeRef}
        id={`${id}-nome`}
        className="entrada-jogador"
        type="text"
        value={nome}
        maxLength={nomeOpcional?.tamanhoMaximo}
        placeholder={nomeOpcional?.padrao}
        autoComplete="off"
        enterKeyHint="next"
        onKeyDown={irPara(`${id}-apelido`)}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${id}-erro` : undefined}
        onChange={(evento) => {
          setNome(evento.target.value)
          setErro(null)
        }}
      />
      {erro && (
        <p id={`${id}-erro`} className="erro-jogador" role="alert">
          {t(CHAVE_ERRO[erro])}
        </p>
      )}

      <label className="campo-jogador" htmlFor={`${id}-apelido`}>
        {t('players.nickname')}
      </label>
      <input
        id={`${id}-apelido`}
        className="entrada-jogador"
        type="text"
        value={apelido}
        autoComplete="off"
        enterKeyHint="next"
        onKeyDown={irPara(`${id}-clube`)}
        onChange={(evento) => setApelido(evento.target.value)}
      />

      <label className="campo-jogador" htmlFor={`${id}-clube`}>
        {t('players.club')}
      </label>
      <input
        id={`${id}-clube`}
        className="entrada-jogador"
        type="text"
        value={clube}
        autoComplete="off"
        enterKeyHint="done"
        autoCapitalize="words"
        onChange={(evento) => setClube(evento.target.value)}
      />
      {sugestoes.length > 0 && (
        <ul className="sugestoes-clube" aria-label={t('players.clubSuggestions')}>
          {sugestoes.map((sugestao) => (
            <li key={sugestao}>
              <button type="button" onClick={() => setClube(sugestao)}>
                {sugestao}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Sempre aberto, separado por uma divisória (pedido do usuário em 03/12/2026: sem seta de abrir). */}
      <section className="contas-jogador" aria-labelledby={`${id}-contas`}>
        <h3 id={`${id}-contas`} className="contas-jogador__titulo">
          {t('players.accounts')}
        </h3>
        {PLATAFORMAS.map(({ id: plataforma, nome: site }) => (
          <fieldset key={plataforma} className="conta-jogador">
            <legend>{site}</legend>
            {(['nick', 'id'] as const).map((campo) => (
              <input
                key={campo}
                className="entrada-jogador"
                type="text"
                value={contas[plataforma]?.[campo] ?? ''}
                maxLength={TAMANHO_MAXIMO_CONTA}
                placeholder={t(campo === 'nick' ? 'players.accountNick' : 'players.accountId')}
                aria-label={t(campo === 'nick' ? 'players.accountNickOn' : 'players.accountIdOn', { site })}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(evento) => mudarConta(plataforma, campo, evento.target.value)}
              />
            ))}
          </fieldset>
        ))}
      </section>

      <div className="acoes-form-jogador">
        <button type="button" className="btn-contorno" onClick={aoCancelar}>
          {rotuloCancelar ?? t('actions.cancel')}
        </button>
        <button type="submit" className="btn-primario">
          {rotuloSalvar ?? t('players.save')}
        </button>
      </div>
    </form>
  )
}
