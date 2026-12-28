/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import {
  COR_BARRA_NAVEGADOR,
  resolverTema,
  TEMA_AZUL,
  type PreferenciaTema,
  type TemaEfetivo,
} from '@/compartilhado/tema/temas'

/**
 * Chaves no localStorage. As mesmas do script em `index.html`, que aplica o
 * tema e as classes antes do React montar (sem piscar o tema claro).
 */
const CHAVES_PREFERENCIAS = {
  tema: 'riichi-manager-tema',
  modoCompacto: 'riichi-manager-modo-compacto',
  toqueAmpliado: 'riichi-manager-toque-ampliado',
  telaCheiaMesa: 'riichi-manager-tela-cheia-mesa',
  telaAcesaMesa: 'riichi-manager-tela-acesa-mesa',
  qrNasImagens: 'riichi-manager-qr-nas-imagens',
  pedras: 'riichi-manager-pedras',
  tamanhoTexto: 'riichi-manager-tamanho-texto',
  contraste: 'riichi-manager-contraste',
  daltonismo: 'riichi-manager-daltonismo',
  movimento: 'riichi-manager-movimento',
  tempoAvisos: 'riichi-manager-tempo-avisos',
} as const

/** Ajuste antigo, só lido: quem tinha o alto contraste ligado continua com ele. */
const CHAVE_ALTO_CONTRASTE_ANTIGA = 'riichi-manager-alto-contraste'

/** Cor das pedras: automático segue o tema (pretas no claro, brancas no escuro). */
export type PreferenciaPedras = 'automatico' | 'brancas' | 'pretas'
type PedrasEfetivas = 'brancas' | 'pretas'

function resolverPedras(pedras: PreferenciaPedras, tema: TemaEfetivo): PedrasEfetivas {
  if (pedras !== 'automatico') return pedras
  return tema === 'claro' ? 'pretas' : 'brancas'
}

/** Ajustes › Acessibilidade. A primeira opção de cada lista é o padrão. */
export const TAMANHOS_TEXTO = ['padrao', 'grande', 'maior', 'maximo'] as const
export const CONTRASTES = ['automatico', 'ligado', 'desligado'] as const
export const MOVIMENTOS = ['automatico', 'reduzido'] as const
export const TEMPOS_AVISOS = ['padrao', 'dobro', 'manual'] as const

interface PreferenciasAcessibilidade {
  tamanhoTexto: (typeof TAMANHOS_TEXTO)[number]
  contraste: (typeof CONTRASTES)[number]
  daltonismo: boolean
  movimento: (typeof MOVIMENTOS)[number]
  toqueAmpliado: boolean
  tempoAvisos: (typeof TEMPOS_AVISOS)[number]
}

const ACESSIBILIDADE_PADRAO: PreferenciasAcessibilidade = {
  tamanhoTexto: 'padrao',
  contraste: 'automatico',
  daltonismo: false,
  movimento: 'automatico',
  toqueAmpliado: false,
  tempoAvisos: 'padrao',
}

interface Preferencias extends PreferenciasAcessibilidade {
  tema: PreferenciaTema
  modoCompacto: boolean
  /** Entra em tela cheia no toque que abre uma mesa. */
  telaCheiaMesa: boolean
  telaAcesaMesa: boolean
  /** QR do app no rodapé das imagens compartilhadas. */
  qrNasImagens: boolean
  pedras: PreferenciaPedras
}

interface ContextoPreferencias extends Preferencias {
  temaEfetivo: TemaEfetivo
  pedrasEfetivas: PedrasEfetivas
  alterar: <Chave extends keyof Preferencias>(chave: Chave, valor: Preferencias[Chave]) => void
  restaurarAcessibilidade: () => void
}

const PreferenciasContext = createContext<ContextoPreferencias | null>(null)

const CONSULTA_ESCURO = '(prefers-color-scheme: dark)'
const CONSULTA_CONTRASTE = '(prefers-contrast: more)'

function lerArmazenado(chave: string) {
  try {
    return window.localStorage.getItem(chave)
  } catch {
    return null
  }
}

function salvar(chave: string, valor: string) {
  try {
    window.localStorage.setItem(chave, valor)
  } catch {
    // Navegação privada ou armazenamento bloqueado: a escolha vale só nesta sessão.
  }
}

function lerPedras(valor: string | null): PreferenciaPedras {
  return valor === 'brancas' || valor === 'pretas' ? valor : 'automatico'
}

/** Valor fora da lista (de outra versão ou editado à mão) vira o padrão. */
function lerOpcao<Opcao extends string>(chave: string, opcoes: readonly Opcao[]): Opcao {
  const salvo = lerArmazenado(chave)
  return opcoes.find((opcao) => opcao === salvo) ?? opcoes[0]
}

function lerContraste() {
  if (lerArmazenado(CHAVES_PREFERENCIAS.contraste) === null) {
    return lerArmazenado(CHAVE_ALTO_CONTRASTE_ANTIGA) === 'true' ? 'ligado' : 'automatico'
  }
  return lerOpcao(CHAVES_PREFERENCIAS.contraste, CONTRASTES)
}

function lerPreferencias(): Preferencias {
  const tema = lerArmazenado(CHAVES_PREFERENCIAS.tema)
  return {
    // Sem escolha salva, o app abre no tema escuro.
    // O claro agora é o Azul: quem tinha "azul" salvo fica no claro.
    tema: tema === 'claro' || tema === 'azul' ? 'claro' : tema === 'automatico' ? 'automatico' : 'escuro',
    modoCompacto: lerArmazenado(CHAVES_PREFERENCIAS.modoCompacto) === 'true',
    toqueAmpliado: lerArmazenado(CHAVES_PREFERENCIAS.toqueAmpliado) === 'true',
    telaCheiaMesa: lerArmazenado(CHAVES_PREFERENCIAS.telaCheiaMesa) === 'true',
    telaAcesaMesa: lerArmazenado(CHAVES_PREFERENCIAS.telaAcesaMesa) !== 'false',
    qrNasImagens: lerArmazenado(CHAVES_PREFERENCIAS.qrNasImagens) !== 'false',
    pedras: lerPedras(lerArmazenado(CHAVES_PREFERENCIAS.pedras)),
    tamanhoTexto: lerOpcao(CHAVES_PREFERENCIAS.tamanhoTexto, TAMANHOS_TEXTO),
    contraste: lerContraste(),
    daltonismo: lerArmazenado(CHAVES_PREFERENCIAS.daltonismo) === 'true',
    movimento: lerOpcao(CHAVES_PREFERENCIAS.movimento, MOVIMENTOS),
    tempoAvisos: lerOpcao(CHAVES_PREFERENCIAS.tempoAvisos, TEMPOS_AVISOS),
  }
}

function sistemaEstaEscuro() {
  return window.matchMedia?.(CONSULTA_ESCURO).matches ?? false
}

/**
 * Preferências de uso (tema, modo compacto e os ajustes de Acessibilidade).
 * Aplicadas no documento desde a abertura do app, em qualquer tela.
 */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState(lerPreferencias)
  const [sistemaEscuro, setSistemaEscuro] = useState(sistemaEstaEscuro)

  useEffect(() => {
    const consulta = window.matchMedia?.(CONSULTA_ESCURO)
    if (!consulta) return
    const aoMudar = (evento: MediaQueryListEvent) => setSistemaEscuro(evento.matches)
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  const aparelhoPedeContraste = useMediaQuery(CONSULTA_CONTRASTE)
  const altoContraste =
    preferencias.contraste === 'ligado' || (preferencias.contraste === 'automatico' && aparelhoPedeContraste)
  useEffect(() => {
    document.body.classList.toggle('alto-contraste', altoContraste)
  }, [altoContraste])

  const temaEfetivo = resolverTema(preferencias.tema, sistemaEscuro)
  const pedrasEfetivas = resolverPedras(preferencias.pedras, temaEfetivo)

  // Face das pedras (CSS) e arte (PedraSvg) leem daqui.
  useEffect(() => {
    document.documentElement.dataset.pedras = pedrasEfetivas
  }, [pedrasEfetivas])

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.tema = temaEfetivo
    raiz.style.colorScheme = temaEfetivo === 'escuro' ? 'dark' : 'light'
    // O tema claro é sempre o Azul.
    const azul = temaEfetivo === 'claro'
    if (azul) raiz.dataset.cor = 'azul'
    else delete raiz.dataset.cor
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', azul ? TEMA_AZUL.navBackground : COR_BARRA_NAVEGADOR[temaEfetivo])
  }, [temaEfetivo])

  useEffect(() => {
    const { tamanhoTexto, daltonismo, movimento, tempoAvisos, modoCompacto, toqueAmpliado } = preferencias
    const { dataset } = document.documentElement
    if (tamanhoTexto === 'padrao') delete dataset.texto
    else dataset.texto = tamanhoTexto
    if (daltonismo) dataset.daltonismo = ''
    else delete dataset.daltonismo
    if (tempoAvisos === 'padrao') delete dataset.avisos
    else dataset.avisos = tempoAvisos
    document.body.classList.toggle('menos-movimento', movimento === 'reduzido')
    document.body.classList.toggle('modo-compacto', modoCompacto)
    document.body.classList.toggle('toque-ampliado', toqueAmpliado)
    for (const chave of Object.keys(CHAVES_PREFERENCIAS) as (keyof Preferencias)[]) {
      salvar(CHAVES_PREFERENCIAS[chave], String(preferencias[chave]))
    }
  }, [preferencias])

  const alterar = useCallback<ContextoPreferencias['alterar']>((chave, valor) => {
    setPreferencias((atuais) => ({ ...atuais, [chave]: valor }))
  }, [])

  const restaurarAcessibilidade = useCallback(() => {
    setPreferencias((atuais) => ({ ...atuais, ...ACESSIBILIDADE_PADRAO }))
  }, [])

  const valor = useMemo<ContextoPreferencias>(
    () => ({ ...preferencias, temaEfetivo, pedrasEfetivas, alterar, restaurarAcessibilidade }),
    [preferencias, temaEfetivo, pedrasEfetivas, alterar, restaurarAcessibilidade],
  )

  return <PreferenciasContext.Provider value={valor}>{children}</PreferenciasContext.Provider>
}

export function usePreferencias() {
  const contexto = useContext(PreferenciasContext)
  if (!contexto) {
    throw new Error('usePreferencias deve ser usado dentro de PreferenciasProvider')
  }
  return contexto
}
