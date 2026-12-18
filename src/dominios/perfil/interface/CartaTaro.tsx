import type { ReactNode } from 'react'

/**
 * As 22 cartas do tarô das fotos do Perfil, desenho próprio no espírito art
 * nouveau (pedido do usuário em 03/12/2026, com as cartas do Clube do Tarô de
 * Lord of the Mysteries como inspiração, sem copiar a arte): moldura dourada
 * com volutas, o numeral num cartucho, um arco e o emblema do arcano no meio,
 * cada carta na sua cor. Quadro de 64 por 64, ocupando o círculo inteiro.
 */
const OURO = '#e3bd5b'
const CREME = '#fff4d6'
const ESCURO = '#120e22'
const VERMELHO = '#c0392b'
const AGUA = '#9fd8ff'

/** Estrela de `pontas` pontas, de raio externo `fora` e interno `dentro`. */
function estrela(cx: number, cy: number, fora: number, dentro: number, pontas = 8) {
  const pontos = Array.from({ length: pontas * 2 }, (_, indice) => {
    const raio = indice % 2 === 0 ? fora : dentro
    const angulo = (Math.PI * indice) / pontas - Math.PI / 2
    return `${(cx + raio * Math.cos(angulo)).toFixed(2)} ${(cy + raio * Math.sin(angulo)).toFixed(2)}`
  })
  return `M${pontos.join(' L')}Z`
}

function coracao(cx: number, cy: number, escala: number) {
  const em = (valor: number) => valor * escala
  return `M${cx} ${cy + em(5)} C${cx - em(7)} ${cy} ${cx - em(5)} ${cy - em(6)} ${cx} ${cy - em(2.5)} C${cx + em(5)} ${cy - em(6)} ${cx + em(7)} ${cy} ${cx} ${cy + em(5)}Z`
}

const linha = (largura: number, cor = OURO) =>
  ({ fill: 'none', stroke: cor, strokeWidth: largura, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

const EMBLEMAS: Record<string, ReactNode> = {
  louco: (
    <>
      <path d="M24 37 Q22 27 19 24 Q26 24 29 32 Q30 23 32 18.5 Q34 23 35 32 Q38 24 45 24 Q42 27 40 37Z" fill={OURO} />
      <rect x="23.5" y="37" width="17" height="3.2" rx="1" fill={OURO} />
      {[
        [19, 24],
        [32, 18.5],
        [45, 24],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="1.7" fill={CREME} />
      ))}
      <path d={estrela(32, 44, 1.6, 0.6, 4)} fill={CREME} />
    </>
  ),
  mago: (
    <>
      <path d="M26 21 C26 18 30 18 32 21 C34 24 38 24 38 21 C38 18 34 18 32 21 C30 24 26 24 26 21Z" {...linha(1.2)} />
      <path d="M32 26 V43" {...linha(2.2)} />
      <circle cx="32" cy="26" r="1.8" fill={CREME} />
      <path d={estrela(25, 34, 2.6, 0.8, 4)} fill={CREME} />
      <path d={estrela(39, 34, 2.6, 0.8, 4)} fill={CREME} />
    </>
  ),
  sacerdotisa: (
    <>
      <rect x="21.5" y="21" width="3.4" height="22" fill={ESCURO} stroke={OURO} strokeWidth="0.8" />
      <rect x="39.1" y="21" width="3.4" height="22" fill={CREME} stroke={OURO} strokeWidth="0.8" />
      <path d="M35 23.5 A7 7 0 1 0 35 36.5 A8.5 8.5 0 0 1 35 23.5Z" fill={OURO} />
      <rect x="28" y="38.5" width="8" height="4" rx="1.2" fill={CREME} />
    </>
  ),
  imperatriz: (
    <>
      <circle cx="32" cy="28" r="6" {...linha(2)} />
      <path d="M32 34 V44 M28 39.5 H36" {...linha(2)} />
      {[26, 32, 38].map((cx, indice) => (
        <path key={cx} d={estrela(cx, indice === 1 ? 17.5 : 19, 1.8, 0.7, 5)} fill={CREME} />
      ))}
    </>
  ),
  imperador: (
    <>
      <path d="M23 37 L23 25 L27.5 30.5 L32 21.5 L36.5 30.5 L41 25 L41 37Z" fill={OURO} />
      <rect x="22.5" y="37" width="19" height="3.4" rx="1" fill={OURO} />
      {[27.5, 32, 36.5].map((cx) => (
        <circle key={cx} cx={cx} cy={cx === 32 ? 32.5 : 34} r="1.2" fill={VERMELHO} />
      ))}
      <circle cx="32" cy="44.5" r="1.6" fill={CREME} />
    </>
  ),
  hierofante: (
    <>
      <path d="M32 17.5 V44 M28.5 22.5 H35.5 M26.5 27.5 H37.5 M24.5 32.5 H39.5" {...linha(2)} />
      <circle cx="32" cy="17.5" r="1.4" fill={CREME} />
    </>
  ),
  enamorados: (
    <>
      <path d={coracao(28.5, 32, 1.05)} fill={OURO} />
      <path d={coracao(35.5, 32, 1.05)} fill={CREME} opacity="0.9" />
      <path d={estrela(32, 19.5, 3, 1.1, 8)} fill={OURO} />
    </>
  ),
  carro: (
    <>
      <path d={estrela(32, 21, 3, 1.2, 5)} fill={CREME} />
      <rect x="23.5" y="26" width="17" height="10" rx="1.5" fill={OURO} />
      {[26.5, 37.5].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="39.5" r="4" fill={ESCURO} {...{ stroke: OURO, strokeWidth: 1.4 }} />
          <path d={`M${cx - 4} 39.5 H${cx + 4} M${cx} 35.5 V43.5`} {...linha(0.7)} />
        </g>
      ))}
    </>
  ),
  forca: (
    <>
      <path d="M26 18.5 C26 15.5 30 15.5 32 18.5 C34 21.5 38 21.5 38 18.5 C38 15.5 34 15.5 32 18.5 C30 21.5 26 21.5 26 18.5Z" {...linha(1)} />
      <path d={estrela(32, 32, 11, 8, 12)} fill={OURO} />
      <circle cx="32" cy="32" r="6.5" fill={CREME} />
      <circle cx="29.6" cy="31" r="0.9" fill={ESCURO} />
      <circle cx="34.4" cy="31" r="0.9" fill={ESCURO} />
      <path d="M30.6 33.6 H33.4 L32 35.2Z" fill={ESCURO} />
    </>
  ),
  eremita: (
    <>
      <circle cx="32" cy="30" r="11" fill={CREME} opacity="0.15" />
      <circle cx="32" cy="18.8" r="1.4" {...linha(0.9)} />
      <path d="M26.5 23.5 L32 20.2 L37.5 23.5Z" fill={OURO} />
      <rect x="27" y="23.5" width="10" height="13" rx="1" fill={CREME} fillOpacity="0.25" stroke={OURO} strokeWidth="1.2" />
      <path d={estrela(32, 30, 3, 1.1, 6)} fill={CREME} />
      <rect x="26" y="36.5" width="12" height="2.6" rx="0.8" fill={OURO} />
      <path d="M32 39 V45" {...linha(1.2)} />
    </>
  ),
  roda: (
    <>
      <circle cx="32" cy="31" r="10.5" {...linha(1.6)} />
      <circle cx="32" cy="31" r="7" {...linha(0.6)} />
      {Array.from({ length: 8 }, (_, raio) => {
        const angulo = (Math.PI * raio) / 4
        return (
          <path
            key={raio}
            d={`M${32 + 3 * Math.cos(angulo)} ${31 + 3 * Math.sin(angulo)} L${32 + 10.5 * Math.cos(angulo)} ${31 + 10.5 * Math.sin(angulo)}`}
            {...linha(1)}
          />
        )
      })}
      <circle cx="32" cy="31" r="3" fill={OURO} />
      {[
        [32, 20.5],
        [42.5, 31],
        [32, 41.5],
        [21.5, 31],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill={CREME} />
      ))}
    </>
  ),
  justica: (
    <>
      <path d="M32 18.5 V42 M22 23 H42 M22 23 L19 32 M22 23 L25 32 M42 23 L39 32 M42 23 L45 32" {...linha(1.2)} />
      <path d="M18.5 32 Q22 36.5 25.5 32Z" fill={OURO} />
      <path d="M38.5 32 Q42 36.5 45.5 32Z" fill={OURO} />
      <rect x="27" y="42" width="10" height="2.4" rx="0.8" fill={OURO} />
      <circle cx="32" cy="18.5" r="1.6" fill={CREME} />
    </>
  ),
  enforcado: (
    <>
      <path d="M23 18 H41" {...linha(1.8)} />
      <path d="M32 18 V20" {...linha(1)} />
      <circle cx="32" cy="38.5" r="5.5" fill={CREME} fillOpacity="0.3" stroke={OURO} strokeWidth="0.8" />
      <path d="M32 20 V36 M32 26 L36.5 23 L32 21.5 M32 33 L28 35.5 M32 33 L36 35.5" {...linha(1.8)} />
      <circle cx="32" cy="38.5" r="2.6" fill={OURO} />
    </>
  ),
  morte: (
    <>
      <path d="M22.5 44 L40 18.5" {...linha(1.3)} />
      <path d="M40 18.5 Q46.5 22 44.5 30 Q42 23.5 37 21.5Z" fill={OURO} />
      <circle cx="31" cy="29" r="7.5" fill={CREME} />
      <rect x="27" y="33.5" width="8" height="5" rx="1.5" fill={CREME} />
      <circle cx="28.3" cy="29" r="2" fill={ESCURO} />
      <circle cx="33.7" cy="29" r="2" fill={ESCURO} />
      <path d="M30.2 33 H31.8 L31 31.4Z" fill={ESCURO} />
      <path d="M29 36 V38.5 M31 36 V38.5 M33 36 V38.5" {...linha(0.6, ESCURO)} />
    </>
  ),
  temperanca: (
    <>
      <path d={estrela(32, 18.5, 2.4, 1, 8)} fill={CREME} />
      <path d="M35 21.5 H43 L41.5 28.5 H36.5Z" fill={OURO} />
      <path d="M39 28.5 V31 M37 31 H41" {...linha(1)} />
      <path d="M21 31.5 H29 L27.5 38.5 H22.5Z" fill={OURO} />
      <path d="M25 38.5 V41.5 M23 41.5 H27" {...linha(1)} />
      <path d="M36.5 27 Q30 25 27.5 32" {...linha(1.6, AGUA)} />
    </>
  ),
  diabo: (
    <>
      <path d="M27 30 Q20 24 23 16 Q24 24 30 27Z" fill={OURO} />
      <path d="M37 30 Q44 24 41 16 Q40 24 34 27Z" fill={OURO} />
      <circle cx="32" cy="32" r="5.5" fill={ESCURO} stroke={OURO} strokeWidth="1" />
      <circle cx="30.2" cy="31.5" r="1" fill="#ff5a4a" />
      <circle cx="33.8" cy="31.5" r="1" fill="#ff5a4a" />
      {[28, 32, 36].map((cx) => (
        <circle key={cx} cx={cx} cy="42" r="1.6" {...linha(0.8)} />
      ))}
    </>
  ),
  torre: (
    <>
      <path d="M26 44 L27.5 24 H36.5 L38 44Z" fill={OURO} />
      <path d="M26 24 V19.5 H28.4 V21.5 H30.8 V19.5 H33.2 V21.5 H35.6 V19.5 H38 V24Z" fill={OURO} />
      <rect x="31" y="29" width="2" height="4.5" rx="1" fill={ESCURO} />
      <rect x="31" y="37" width="2" height="4" rx="1" fill={ESCURO} />
      <path d="M44 14 L37 22 L40.5 22.5 L35 30 L42.5 21 L39 20.5Z" fill={CREME} />
    </>
  ),
  estrela: (
    <>
      <path d={estrela(32, 29, 9.5, 3.2, 8)} fill={OURO} />
      {[
        [23.5, 20],
        [40.5, 20],
        [23.5, 37.5],
        [40.5, 37.5],
      ].map(([cx, cy]) => (
        <path key={`${cx}-${cy}`} d={estrela(cx, cy, 2.4, 0.9, 8)} fill={CREME} />
      ))}
      <path d="M21 43.5 Q24.5 41.5 28 43.5 T35 43.5 T42 43.5" {...linha(1.2, AGUA)} />
    </>
  ),
  lua: (
    <>
      <path d="M37 19 A11 11 0 1 0 37 41 A13 13 0 0 1 37 19Z" fill={OURO} />
      <circle cx="30" cy="27.5" r="0.9" fill={ESCURO} />
      <path d="M28.5 33 Q30 34 31.2 33.2" {...linha(0.7, ESCURO)} />
      <path d={estrela(40, 24, 1.8, 0.7, 4)} fill={CREME} />
      <path d={estrela(41, 36, 1.4, 0.5, 4)} fill={CREME} />
      {[28, 32, 36].map((cx, indice) => (
        <circle key={cx} cx={cx} cy={indice === 1 ? 45 : 43.5} r="0.9" fill={AGUA} />
      ))}
    </>
  ),
  sol: (
    <>
      <path d={estrela(32, 30, 12, 7.5, 12)} fill={OURO} />
      <circle cx="32" cy="30" r="6.8" fill={CREME} />
      <circle cx="29.8" cy="29" r="0.8" fill="#7a4a08" />
      <circle cx="34.2" cy="29" r="0.8" fill="#7a4a08" />
      <path d="M29.5 32 Q32 34 34.5 32" {...linha(0.8, '#7a4a08')} />
    </>
  ),
  julgamento: (
    <>
      <path d="M22 37 L36 25.5" {...linha(2)} />
      <path d="M35 22 L42.5 17.5 L44.5 26.5 L38 27.5Z" fill={OURO} />
      <rect x="25" y="33.5" width="8.5" height="7" fill={CREME} />
      <path d="M29.25 34 V40 M25.5 36.8 H33" {...linha(1.1, VERMELHO)} />
      <path d="M20 45 Q23 42 26 44.5 Q29 42 32 44.5 Q35 42 38 44.5 Q41 42 44 45" {...linha(1, CREME)} />
    </>
  ),
  mundo: (
    <>
      <ellipse cx="32" cy="31" rx="8.5" ry="11.5" {...linha(2.6, '#6fbf73')} />
      <ellipse cx="32" cy="31" rx="8.5" ry="11.5" {...linha(1, OURO)} strokeDasharray="1.2 2.4" />
      <path d="M29.5 18.5 L34.5 21.5 M34.5 18.5 L29.5 21.5 M29.5 40.5 L34.5 43.5 M34.5 40.5 L29.5 43.5" {...linha(1.1, VERMELHO)} />
      <circle cx="32" cy="31" r="4" fill={OURO} />
      <path d="M28 31 H36 M32 27 Q29.5 31 32 35 Q34.5 31 32 27" {...linha(0.6, ESCURO)} />
    </>
  ),
}

/** Cor de cada carta: o fundo escuro e o claro do degradê. */
const CORES: Record<string, [string, string]> = {
  louco: ['#1d2b5a', '#4a6fb5'],
  mago: ['#3a1650', '#8a3fa8'],
  sacerdotisa: ['#0f2440', '#2f5f8f'],
  imperatriz: ['#173d2a', '#3f8f5a'],
  imperador: ['#4a1414', '#a33a2a'],
  hierofante: ['#3d2a10', '#8f6a2f'],
  enamorados: ['#4a1530', '#b0476e'],
  carro: ['#14304a', '#3d7aa8'],
  forca: ['#4a2a0f', '#b8742a'],
  eremita: ['#1a1a3a', '#4b4b8f'],
  roda: ['#2e1a4a', '#6f4bb0'],
  justica: ['#10363a', '#2f8a8f'],
  enforcado: ['#2a1846', '#6a4fb5'],
  morte: ['#18181f', '#4a4a5a'],
  temperanca: ['#123a3f', '#3f9fa0'],
  diabo: ['#3a0d12', '#8f1f2a'],
  torre: ['#1f1a2e', '#5a4a7a'],
  estrela: ['#0d2a4a', '#2f7fc0'],
  lua: ['#141c3d', '#3a4f9f'],
  sol: ['#4a3008', '#c88a1f'],
  julgamento: ['#3a1a2a', '#a04f6f'],
  mundo: ['#0f3a2a', '#2f9f6f'],
}

/** Voluta de canto da moldura, virada para dentro da carta. */
function voluta(x: number, y: number, sx: 1 | -1, sy: 1 | -1) {
  return (
    <g key={`${x}-${y}`}>
      <path
        d={`M${x} ${y + 7 * sy} Q${x} ${y} ${x + 7 * sx} ${y} M${x + 1.8 * sx} ${y + 4.5 * sy} Q${x + 1.8 * sx} ${y + 1.8 * sy} ${x + 4.5 * sx} ${y + 1.8 * sy}`}
        {...linha(0.7)}
      />
      <circle cx={x + 3.6 * sx} cy={y + 3.6 * sy} r="0.8" fill={OURO} />
    </g>
  )
}

export default function CartaTaro({ id, numeral }: { id: string; numeral: string }) {
  const [escuro, claro] = CORES[id] ?? ['#1d2b5a', '#4a6fb5']
  const degrade = `taro-${id}`
  const larguraCartucho = 6 + numeral.length * 2.6

  return (
    <svg className="avatar-desenho avatar-desenho--cheio" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={degrade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={escuro} />
          <stop offset="55%" stopColor={claro} />
          <stop offset="100%" stopColor={escuro} />
        </linearGradient>
      </defs>
      {/* A bola na cor da carta, com os aros dourados do Zodíaco (pedido do usuário em 18/12/2026). */}
      <rect width="64" height="64" fill={escuro} />
      <circle cx="32" cy="32" r="29.5" fill="none" stroke={OURO} strokeWidth={1.6} />
      <circle cx="32" cy="32" r="27" fill="none" stroke={OURO} strokeWidth={0.7} strokeDasharray="1.6 1.6" />
      <rect x="16" y="4" width="32" height="56" rx="4" fill={`url(#${degrade})`} stroke={OURO} strokeWidth="1.4" />
      <rect x="18.5" y="6.5" width="27" height="51" rx="2" {...linha(0.55)} />
      {voluta(18.5, 6.5, 1, 1)}
      {voluta(45.5, 6.5, -1, 1)}
      {voluta(18.5, 57.5, 1, -1)}
      {voluta(45.5, 57.5, -1, -1)}
      <path d="M21 47 V24 Q21 13.5 32 13 Q43 13.5 43 24 V47" {...linha(0.6)} />
      <circle cx="32" cy="30" r="10.5" fill={CREME} opacity="0.1" />
      {EMBLEMAS[id]}
      <rect
        x={32 - larguraCartucho / 2}
        y="3"
        width={larguraCartucho}
        height="7"
        rx="1.4"
        fill={ESCURO}
        stroke={OURO}
        strokeWidth="0.8"
      />
      <text
        x="32"
        y="8.3"
        textAnchor="middle"
        fill={OURO}
        fontSize={numeral.length > 3 ? 3.8 : 4.6}
        fontWeight="700"
        fontFamily="Georgia, 'Times New Roman', serif"
      >
        {numeral}
      </text>
      <path d="M22 50.5 H42 L40.4 53.3 L42 56 H22 L23.6 53.3Z" fill={OURO} />
      <path d="M25 53.3 H39" {...linha(0.5, ESCURO)} />
    </svg>
  )
}
