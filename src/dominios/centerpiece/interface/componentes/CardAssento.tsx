import { useRef, type ReactNode } from 'react'
import { KANJI_VENTO, ORDEM_VENTOS, type Cadeira } from '../../logica/partida'

/** Tempo do toque longo, em ms. */
const TOQUE_LONGO_MS = 550

/**
 * Card quadrado de assento (Nova partida e mesa do Torneio): o kanji do vento
 * grande, o nome embaixo e, opcional, uma linha de destaque (os pontos).
 * Borda tracejada até ser atribuído; contínua quando `ocupado`.
 */
export default function CardAssento({
  cadeira,
  semVento = false,
  principal,
  apoio,
  destaque,
  ocupado,
  comWo = false,
  rotulo,
  aoTocar,
  aoTocarLongo,
}: {
  cadeira: Cadeira
  /** A ordem dos ventos não é conhecida: só o nome, sem nada no lugar do kanji. */
  semVento?: boolean
  /** Apelido (ou nome) em destaque. */
  principal: ReactNode
  /** Nome completo embaixo do apelido. */
  apoio?: ReactNode
  /** Linha extra abaixo do nome, como os pontos. */
  destaque?: ReactNode
  ocupado: boolean
  /** Saiu no meio: o card fica avermelhado, como na mesa sorteada. */
  comWo?: boolean
  rotulo: string
  aoTocar: () => void
  aoTocarLongo?: () => void
}) {
  const temporizador = useRef<number | null>(null)
  const disparouLongo = useRef(false)
  const cancelar = () => {
    if (temporizador.current !== null) window.clearTimeout(temporizador.current)
    temporizador.current = null
  }

  return (
    <button
      type="button"
      className={`ptd-assento${ocupado ? ' ptd-assento--ocupado' : ''}${comWo ? ' ptd-assento--wo' : ''}`}
      onPointerDown={
        aoTocarLongo
          ? () => {
              disparouLongo.current = false
              cancelar()
              temporizador.current = window.setTimeout(() => {
                disparouLongo.current = true
                aoTocarLongo()
              }, TOQUE_LONGO_MS)
            }
          : undefined
      }
      onPointerUp={aoTocarLongo ? cancelar : undefined}
      onPointerLeave={aoTocarLongo ? cancelar : undefined}
      onPointerCancel={aoTocarLongo ? cancelar : undefined}
      // Clique direito (mouse) troca o jogador, como o toque longo. No toque, o
      // menu de contexto vem junto do toque longo: só conta se ele ainda não disparou.
      onContextMenu={
        aoTocarLongo
          ? (evento) => {
              evento.preventDefault()
              if (disparouLongo.current) return
              cancelar()
              disparouLongo.current = true
              aoTocarLongo()
            }
          : undefined
      }
      onClick={() => {
        // O toque longo já abriu a troca: o clique que vem junto não conta.
        if (disparouLongo.current) {
          disparouLongo.current = false
          return
        }
        aoTocar()
      }}
    >
      {!semVento && (
        <span className="ptd-assento-kanji">
          {KANJI_VENTO[ORDEM_VENTOS[cadeira]]}
        </span>
      )}
      <span className="ptd-assento-nomes">
        <span className="ptd-assento-nome">{principal}</span>
        {apoio && <span className="ptd-assento-apoio">{apoio}</span>}
      </span>
      {destaque}
      <span className="sr-only">, {rotulo}</span>
    </button>
  )
}
