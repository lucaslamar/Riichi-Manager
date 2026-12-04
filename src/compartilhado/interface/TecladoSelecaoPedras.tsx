import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import './teclado-selecao-pedras.css'

/** As 34 pedras, uma linha por naipe e as honras embaixo (Leste a Chun). */
const LINHAS = [
  { naipe: 'm', chave: 'tileKeyboard.man', pedras: 9 },
  { naipe: 'p', chave: 'tileKeyboard.pin', pedras: 9 },
  { naipe: 's', chave: 'tileKeyboard.sou', pedras: 9 },
  { naipe: 'z', chave: 'tileKeyboard.honors', pedras: 7 },
] as const

type EstadoPedra = 'marcada' | 'certa' | 'faltou' | 'errada' | ''

function estadoDaPedra(pedra: string, marcadas: readonly string[], corretas?: readonly string[]): EstadoPedra {
  const marcada = marcadas.includes(pedra)
  if (!corretas) return marcada ? 'marcada' : ''
  const correta = corretas.includes(pedra)
  if (correta) return marcada ? 'certa' : 'faltou'
  return marcada ? 'errada' : ''
}

const ICONE: Partial<Record<EstadoPedra, string>> = {
  marcada: 'fa-check',
  certa: 'fa-check',
  faltou: 'fa-plus',
  errada: 'fa-xmark',
}

/**
 * Teclado para marcar várias pedras (esperas, pedras úteis). Tem o visual das
 * pedras do teclado da calculadora, sem a lógica dela. Com `corretas`, mostra a
 * correção (certa, faltou marcar ou errada, com ícone além da cor) e trava.
 */
export function TecladoSelecaoPedras({
  marcadas,
  aoAlternar,
  corretas,
}: {
  marcadas: readonly string[]
  aoAlternar: (pedra: string) => void
  corretas?: readonly string[]
}) {
  const { t } = useI18n()

  return (
    <div className="teclado-selecao" role="group" aria-label={t('tileKeyboard.label')}>
      {LINHAS.map(({ naipe, chave, pedras }) => (
        <div key={naipe} className={`teclado-selecao-linha naipe-${naipe}`} role="group" aria-label={t(chave)}>
          {Array.from({ length: pedras }, (_, indice) => {
            const pedra = `${indice + 1}${naipe}`
            const estado = estadoDaPedra(pedra, marcadas, corretas)
            const icone = ICONE[estado]
            const nome = nomePedraAcessivel(pedra)
            return (
              <button
                key={pedra}
                type="button"
                className={`teclado-selecao-pedra ${estado}`}
                aria-pressed={marcadas.includes(pedra)}
                aria-label={corretas && estado ? `${nome}, ${t(`tileKeyboard.states.${estado}`)}` : nome}
                disabled={!!corretas}
                onClick={() => aoAlternar(pedra)}
              >
                <PedraSvg pedra={pedra} />
                {icone && (
                  <span className="teclado-selecao-selo" aria-hidden="true">
                    <i className={`fas ${icone}`} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
