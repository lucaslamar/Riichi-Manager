import type { ReactNode } from 'react'

/**
 * Desenhos próprios das fotos do Perfil, num quadro de 64 por 64. Os traços
 * usam `currentColor` (a cor do tema). Bandeiras, causas e o time levam as
 * cores reais, e o zodíaco vai num medalhão vermelho com traço dourado.
 */
const traco = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const olhos = (esquerdo: [number, number], direito: [number, number], raio = 2.4) => (
  <>
    <circle cx={esquerdo[0]} cy={esquerdo[1]} r={raio} fill="currentColor" />
    <circle cx={direito[0]} cy={direito[1]} r={raio} fill="currentColor" />
  </>
)

const ARCO_IRIS = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787']

const VERMELHO_CHINES = '#b3121b'
const OURO_CHINES = '#f2c14e'

/** O animal em dourado sobre o vermelho, com aro duplo, como um medalhão chinês. */
const medalhao = (animal: ReactNode) => (
  <>
    <rect width="64" height="64" fill={VERMELHO_CHINES} />
    <circle cx="32" cy="32" r="29.5" fill="none" stroke={OURO_CHINES} strokeWidth={1.6} />
    <circle cx="32" cy="32" r="27" fill="none" stroke={OURO_CHINES} strokeWidth={0.7} strokeDasharray="1.6 1.6" />
    <g style={{ color: OURO_CHINES }} transform="translate(32 32) scale(0.74) translate(-32 -32)">
      {animal}
    </g>
  </>
)

/** Os pontos do 6. O outro dado mostra 1, com o ponto vermelho dos dados de mahjong. */
const PONTOS_SEIS: [number, number][] = [
  [7, 6],
  [19, 6],
  [7, 13],
  [19, 13],
  [7, 20],
  [19, 20],
]

const dado = (x: number, y: number, angulo: number, pontos: [number, number][], um = false) => (
  <g transform={`rotate(${angulo} ${x + 13} ${y + 13}) translate(${x} ${y})`}>
    <rect width="26" height="26" rx="5" {...traco} strokeWidth={2.5} />
    {pontos.map(([px, py]) => (
      <circle key={`${px}-${py}`} cx={px} cy={py} r={um ? 4 : 2.2} fill={um ? '#e40303' : 'currentColor'} />
    ))}
  </g>
)

/**
 * Um palito de pontos no leque, girado em volta do pé. Os pontos pretos são as
 * marcas do palito (o de 100 tem 8, o de 10.000 tem 4 e o vermelho do meio), e
 * o fundo cobre o palito de trás.
 */
const palito = (angulo: number, pontos: [number, number][], vermelho = false) => (
  <g transform={`rotate(${angulo} 32 58)`}>
    <rect x="27" y="12" width="10" height="46" rx="5" {...traco} strokeWidth={2.5} style={{ fill: 'var(--superficie)' }} />
    {pontos.map(([px, py]) => (
      <circle key={`${px}-${py}`} cx={px} cy={py} r="1.3" fill="currentColor" />
    ))}
    {vermelho && <circle cx="32" cy="35" r="2.6" fill="#e40303" />}
  </g>
)

/** Quatro peças de quebra-cabeça, cada uma com o encaixe entrando na vizinha. */
const PECAS = [
  { x: 10, y: 10, cor: '#e53935', encaixe: [34.5, 21] },
  { x: 32, y: 10, cor: '#fdd835', encaixe: [43, 34.5] },
  { x: 32, y: 32, cor: '#1e88e5', encaixe: [29.5, 43] },
  { x: 10, y: 32, cor: '#4fc3f7', encaixe: [21, 29.5] },
]

/** Punho erguido: ícone hand-fist do Font Awesome Free 6.5.2 (CC BY 4.0), num quadro de 448 por 512. */
const PUNHO =
  'M192 0c17.7 0 32 14.3 32 32V144H160V32c0-17.7 14.3-32 32-32zM64 64c0-17.7 14.3-32 32-32s32 14.3 32 32v80H64V64zm192 0c0-17.7 14.3-32 32-32s32 14.3 32 32v96c0 17.7-14.3 32-32 32s-32-14.3-32-32V64zm96 64c0-17.7 14.3-32 32-32s32 14.3 32 32v64c0 17.7-14.3 32-32 32s-32-14.3-32-32V128zm-96 88l0-.6c9.4 5.4 20.3 8.6 32 8.6c13.2 0 25.4-4 35.6-10.8c8.7 24.9 32.5 42.8 60.4 42.8c11.7 0 22.6-3.1 32-8.6V256c0 52.3-25.1 98.8-64 128v96c0 17.7-14.3 32-32 32H160c-17.7 0-32-14.3-32-32V401.6c-17.3-7.9-33.2-18.8-46.9-32.5L69.5 357.5C45.5 333.5 32 300.9 32 267V240c0-35.3 28.7-64 64-64h88c22.1 0 40 17.9 40 40s-17.9 40-40 40H128c-8.8 0-16 7.2-16 16s7.2 16 16 16h56c39.8 0 72-32.2 72-72z'

/** O punho com `altura` e o topo centrado em (`centro`, `topo`). */
const punho = (centro: number, topo: number, altura: number, cor: string) => {
  const escala = altura / 512
  return (
    <path d={PUNHO} fill={cor} transform={`translate(${centro - (448 * escala) / 2} ${topo}) scale(${escala})`} />
  )
}

/** Cadeira de rodas do Símbolo Internacional de Acesso: ícone wheelchair do Font Awesome Free 6.5.2 (CC BY 4.0), 512 por 512. */
const CADEIRA_DE_RODAS =
  'M192 96a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM120.5 247.2c12.4-4.7 18.7-18.5 14-30.9s-18.5-18.7-30.9-14C43.1 225.1 0 283.5 0 352c0 88.4 71.6 160 160 160c61.2 0 114.3-34.3 141.2-84.7c6.2-11.7 1.8-26.2-9.9-32.5s-26.2-1.8-32.5 9.9C240 440 202.8 464 160 464C98.1 464 48 413.9 48 352c0-47.9 30.1-88.8 72.5-104.8zM259.8 176l-1.9-9.7c-4.5-22.3-24-38.3-46.8-38.3c-30.1 0-52.7 27.5-46.8 57l23.1 115.5c6 29.9 32.2 51.4 62.8 51.4h5.1c.4 0 .8 0 1.3 0h94.1c6.7 0 12.6 4.1 15 10.4L402 459.2c6 16.1 23.8 24.6 40.1 19.1l48-16c16.8-5.6 25.8-23.7 20.2-40.5s-23.7-25.8-40.5-20.2l-18.7 6.2-25.5-68c-11.7-31.2-41.6-51.9-74.9-51.9H282.2l-9.6-48H336c17.7 0 32-14.3 32-32s-14.3-32-32-32H259.8z'

/** O azul do Símbolo Internacional de Acesso. */
const AZUL_ACESSO = '#005eb8'

const DESENHOS: Record<string, ReactNode> = {
  palito: (
    <g transform="rotate(-35 32 32)">
      <rect x="4" y="27" width="56" height="10" rx="5" {...traco} />
      <circle cx="32" cy="32" r="3" fill="#e40303" />
    </g>
  ),
  palitos: (
    <g transform="translate(0 -5)">
      {palito(-42, [
        [30.5, 17],
        [33.5, 17],
        [30.5, 21],
        [33.5, 21],
        [30.5, 49],
        [33.5, 49],
        [30.5, 53],
        [33.5, 53],
      ])}
      {palito(42, [
        [32, 19],
        [32, 24],
        [32, 46],
        [32, 51],
      ], true)}
      {palito(0, [], true)}
    </g>
  ),
  dados: (
    <>
      {dado(3, 18, -12, PONTOS_SEIS)}
      {dado(35, 20, 10, [[13, 13]], true)}
    </>
  ),

  rato: medalhao(
    <>
      <g {...traco}>
        <circle cx="17" cy="20" r="9" />
        <circle cx="47" cy="20" r="9" />
        <path d="M14 34 Q32 10 50 34 Q42 50 32 56 Q22 50 14 34Z" />
        <path d="M27 50 L14 47 M27 52 L15 55 M37 50 L50 47 M37 52 L49 55" strokeWidth={2} />
      </g>
      {olhos([25, 34], [39, 34])}
      <circle cx="32" cy="51" r="2.6" fill="currentColor" />
    </>
  ),
  boi: medalhao(
    <>
      <g {...traco}>
        <path d="M18 20 Q7 18 6 7 Q12 15 22 16" />
        <path d="M46 20 Q57 18 58 7 Q52 15 42 16" />
        <path d="M20 16 H44 Q48 16 47 22 L44 42 H20 L17 22 Q16 16 20 16Z" />
        <path d="M18 24 L9 28 M46 24 L55 28" />
        <ellipse cx="32" cy="47" rx="14" ry="9" />
      </g>
      {olhos([25, 29], [39, 29])}
      {olhos([27, 47], [37, 47], 2)}
    </>
  ),
  tigre: medalhao(
    <>
      <g {...traco}>
        <path d="M17 24 L14 11 L27 18" />
        <path d="M47 24 L50 11 L37 18" />
        <circle cx="32" cy="36" r="20" />
        <path d="M32 19 V26 M26 21 L28 26 M38 21 L36 26" strokeWidth={2.5} />
        <path d="M32 46 Q28 50 25 48 M32 46 Q36 50 39 48" strokeWidth={2.5} />
        <path d="M13 38 L19 39 M13 44 L19 43 M51 38 L45 39 M51 44 L45 43" strokeWidth={2.5} />
      </g>
      {olhos([25, 35], [39, 35])}
      <path d="M28.5 42 H35.5 L32 46Z" fill="currentColor" />
    </>
  ),
  coelho: medalhao(
    <>
      <g {...traco}>
        <ellipse cx="24" cy="15" rx="5" ry="13" />
        <ellipse cx="40" cy="15" rx="5" ry="13" />
        <circle cx="32" cy="41" r="16" />
        <path d="M32 47 Q29 51 27 50 M32 47 Q35 51 37 50" strokeWidth={2.5} />
      </g>
      {olhos([26, 38], [38, 38])}
      <circle cx="32" cy="45" r="2" fill="currentColor" />
    </>
  ),
  dragao: medalhao(
    <>
      <g {...traco}>
        <path d="M23 19 L16 5 M19 11 L11 9" />
        <path d="M41 19 L48 5 M45 11 L53 9" />
        <path d="M20 21 Q32 14 44 21 L46 40 Q44 54 32 56 Q20 54 18 40Z" />
        <path d="M18 28 L9 26 L17 35 M46 28 L55 26 L47 35" />
        <path d="M23 30 L29 33 M41 30 L35 33" />
        <path d="M24 49 Q12 50 8 60 M40 49 Q52 50 56 60" strokeWidth={2.5} />
      </g>
      {olhos([27, 45], [37, 45], 2)}
    </>
  ),
  serpente: medalhao(
    <>
      <g {...traco} strokeWidth={4}>
        <path d="M8 54 Q8 46 20 46 H42 Q52 46 52 38 Q52 30 42 30 H26 Q16 30 16 22 Q16 13 27 13 H34" />
        <path d="M54 12 H60 M58 12 L61 9 M58 12 L61 15" strokeWidth={2} />
      </g>
      <ellipse cx="44" cy="12" rx="10" ry="7" {...traco} />
      <circle cx="47" cy="10" r="2" fill="currentColor" />
    </>
  ),
  cavalo: medalhao(
    <>
      <g {...traco}>
        <path d="M40 18 L43 6 L47 16 Q55 28 52 58 H34 L31 46 Q25 46 21 50 L14 52 Q8 51 10 44 L20 30 Q28 20 40 18Z" />
        <path d="M47 16 Q59 24 57 44" />
      </g>
      <circle cx="34" cy="28" r="2.4" fill="currentColor" />
      <circle cx="14" cy="47" r="1.8" fill="currentColor" />
    </>
  ),
  cabra: medalhao(
    <>
      <g {...traco}>
        <path d="M25 17 Q15 7 10 15 Q7 25 18 26" />
        <path d="M39 17 Q49 7 54 15 Q57 25 46 26" />
        <path d="M22 19 Q32 13 42 19 L40 40 Q36 48 32 48 Q28 48 24 40Z" />
        <path d="M22 25 L12 31 M42 25 L52 31" />
        <path d="M28 48 L32 60 L36 48" />
      </g>
      {olhos([27, 29], [37, 29])}
    </>
  ),
  macaco: medalhao(
    <>
      <g {...traco}>
        <circle cx="12" cy="32" r="7" />
        <circle cx="52" cy="32" r="7" />
        <circle cx="32" cy="32" r="19" />
        <path d="M32 26 Q26 18 21 26 Q17 36 24 44 Q32 50 40 44 Q47 36 43 26 Q38 18 32 26Z" strokeWidth={2.5} />
        <path d="M27 42 Q32 45 37 42" strokeWidth={2.5} />
      </g>
      {olhos([27, 31], [37, 31])}
      {olhos([30, 38], [34, 38], 1.4)}
    </>
  ),
  galo: medalhao(
    <>
      <g {...traco}>
        <path d="M25 15 Q26 6 31 12 Q34 3 38 12 Q43 6 42 17" />
        <path d="M24 18 Q36 12 42 20 L44 34 Q53 26 58 34 Q61 49 46 56 H29 Q18 52 20 38 L22 28" />
        <path d="M24 21 L14 25 L24 28" />
        <path d="M23 30 Q19 37 24 38" />
        <path d="M33 56 V62 M41 56 V62" />
      </g>
      <circle cx="31" cy="22" r="2.4" fill="currentColor" />
    </>
  ),
  cao: medalhao(
    <>
      <g {...traco}>
        <path d="M19 18 Q8 18 8 32 Q8 42 16 40" />
        <path d="M45 18 Q56 18 56 32 Q56 42 48 40" />
        <path d="M18 18 Q32 10 46 18 L48 36 Q46 52 32 54 Q18 52 16 36Z" />
        <path d="M32 45 V48 M32 48 Q28 51 25 49 M32 48 Q36 51 39 49" strokeWidth={2.5} />
      </g>
      {olhos([25, 30], [39, 30])}
      <ellipse cx="32" cy="42" rx="5" ry="3.2" fill="currentColor" />
    </>
  ),
  porco: medalhao(
    <>
      <g {...traco}>
        <path d="M17 22 L13 8 L27 16" />
        <path d="M47 22 L51 8 L37 16" />
        <circle cx="32" cy="35" r="20" />
        <ellipse cx="32" cy="41" rx="9" ry="6" />
      </g>
      {olhos([24, 30], [40, 30])}
      {olhos([29, 41], [35, 41], 1.8)}
    </>
  ),

  biblia: (
    <>
      <g {...traco}>
        <rect x="14" y="5" width="36" height="46" rx="3" />
        <path d="M17 51 V56 Q17 58 19 58 H50 V51" />
        <path d="M21 54.5 H46" strokeWidth={1.5} />
        <path d="M21 5 V51" strokeWidth={2} />
        <path d="M35.5 14 V40 M28 22 H43" strokeWidth={3.5} />
      </g>
      <path d="M41 58 V64 L43.5 61.5 L46 64 V58Z" fill="#c4161c" />
    </>
  ),
  terco: (
    <>
      {Array.from({ length: 16 }, (_, conta) => {
        // As contas em volta, abertas embaixo, onde desce a corrente da cruz.
        const angulo = Math.PI / 2 + 0.35 + (conta / 15) * (2 * Math.PI - 0.7)
        return (
          <circle
            key={conta}
            cx={32 + 17 * Math.cos(angulo)}
            cy={22 + 15 * Math.sin(angulo)}
            r={conta % 5 === 0 ? 2.6 : 1.9}
            fill="currentColor"
          />
        )
      })}
      <circle cx="32" cy="40" r="2.4" fill="currentColor" />
      <circle cx="32" cy="45" r="1.9" fill="currentColor" />
      <path d="M32 49 V62 M26.5 53.5 H37.5" {...traco} strokeWidth={3} />
    </>
  ),

  lgbt: (
    <>
      {ARCO_IRIS.map((cor, indice) => (
        <rect key={cor} x="0" y={indice * (64 / 6)} width="64" height={64 / 6 + 0.5} fill={cor} />
      ))}
    </>
  ),
  autismo: (
    <g transform="rotate(-10 32 32)">
      {PECAS.map(({ x, y, cor }) => (
        <rect key={cor} x={x} y={y} width="22" height="22" fill={cor} />
      ))}
      {PECAS.map(({ cor, encaixe: [cx, cy] }) => (
        <circle key={cor} cx={cx} cy={cy} r="4.5" fill={cor} />
      ))}
    </g>
  ),
  pcd: (
    <>
      <rect width="64" height="64" fill={AZUL_ACESSO} />
      <path d={CADEIRA_DE_RODAS} fill="#ffffff" transform="translate(13 12) scale(0.0742)" />
    </>
  ),
  // Punho preto no amarelo: o preto puro sumia no tema escuro.
  vidasNegras: (
    <>
      <rect width="64" height="64" fill="#fde047" />
      {punho(32, 11, 42, '#111111')}
    </>
  ),
  girlPower: (
    <>
      <rect width="64" height="64" fill="#c2185b" />
      <g fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round">
        <circle cx="32" cy="24" r="15" />
        <path d="M32 39 V60 M23.5 51 H40.5" />
      </g>
      {punho(32, 15.5, 17, '#ffffff')}
    </>
  ),
  flamengo: (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((faixa) => (
        <rect
          key={faixa}
          x="0"
          y={faixa * 8}
          width="64"
          height="8.5"
          fill={faixa % 2 === 0 ? '#c4161c' : '#111111'}
        />
      ))}
    </>
  ),
}

/** O desenho próprio de uma foto. Os `cheio` (bandeiras, time, zodíaco) ocupam o círculo inteiro. */
export default function DesenhoAvatar({ id, cheio = false }: { id: string; cheio?: boolean }) {
  if (!DESENHOS[id]) return null
  return (
    <svg
      className={cheio ? 'avatar-desenho avatar-desenho--cheio' : 'avatar-desenho'}
      viewBox="0 0 64 64"
      aria-hidden="true"
      preserveAspectRatio={cheio ? 'xMidYMid slice' : undefined}
    >
      {DESENHOS[id]}
    </svg>
  )
}
