import type { ReactNode } from 'react'

/**
 * Desenhos próprios das fotos do Perfil, num quadro de 64 por 64. Os traços
 * usam `currentColor` (a cor do tema). Bandeiras e o time levam as cores reais.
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

const DESENHOS: Record<string, ReactNode> = {
  palito: (
    <g transform="rotate(-35 32 32)">
      <rect x="4" y="27" width="56" height="10" rx="5" {...traco} />
      <circle cx="32" cy="32" r="3" fill="#e40303" />
    </g>
  ),
  palitos: (
    <g {...traco} strokeWidth={2.5}>
      <rect x="6" y="14" width="52" height="8" rx="4" />
      <rect x="6" y="28" width="52" height="8" rx="4" />
      <rect x="6" y="42" width="52" height="8" rx="4" />
      <circle cx="32" cy="18" r="1.6" fill="#e40303" stroke="none" />
      {[20, 26, 38, 44].map((x) => (
        <circle key={x} cx={x} cy="32" r="1.4" fill="currentColor" stroke="none" />
      ))}
      {[16, 24, 40, 48].map((x) => (
        <circle key={x} cx={x} cy="46" r="1.4" fill="currentColor" stroke="none" />
      ))}
      <circle cx="32" cy="46" r="1.6" fill="#e40303" stroke="none" />
    </g>
  ),

  rato: (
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
  boi: (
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
  tigre: (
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
  coelho: (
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
  dragao: (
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
  serpente: (
    <>
      <g {...traco} strokeWidth={4}>
        <path d="M8 54 Q8 46 20 46 H42 Q52 46 52 38 Q52 30 42 30 H26 Q16 30 16 22 Q16 13 27 13 H34" />
        <path d="M54 12 H60 M58 12 L61 9 M58 12 L61 15" strokeWidth={2} />
      </g>
      <ellipse cx="44" cy="12" rx="10" ry="7" {...traco} />
      <circle cx="47" cy="10" r="2" fill="currentColor" />
    </>
  ),
  cavalo: (
    <>
      <g {...traco}>
        <path d="M40 18 L43 6 L47 16 Q55 28 52 58 H34 L31 46 Q25 46 21 50 L14 52 Q8 51 10 44 L20 30 Q28 20 40 18Z" />
        <path d="M47 16 Q59 24 57 44" />
      </g>
      <circle cx="34" cy="28" r="2.4" fill="currentColor" />
      <circle cx="14" cy="47" r="1.8" fill="currentColor" />
    </>
  ),
  cabra: (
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
  macaco: (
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
  galo: (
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
  cao: (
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
  porco: (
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
    <>
      <defs>
        <linearGradient id="avatar-autismo" x1="0" x2="1" y1="0" y2="0">
          {ARCO_IRIS.map((cor, indice) => (
            <stop key={cor} offset={`${(indice / (ARCO_IRIS.length - 1)) * 100}%`} stopColor={cor} />
          ))}
        </linearGradient>
      </defs>
      <path
        d="M32 32 C24 19 7 19 7 32 C7 45 24 45 32 32 C40 19 57 19 57 32 C57 45 40 45 32 32Z"
        fill="none"
        stroke="url(#avatar-autismo)"
        strokeWidth={7}
        strokeLinejoin="round"
      />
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

/** O desenho próprio de uma foto. Bandeira e time (`cheio`) ocupam o círculo inteiro. */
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
