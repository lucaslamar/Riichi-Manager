import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import {
  CONQUISTAS,
  type GrupoConquista,
  type NivelConquista,
  type RegraConquista,
} from '@/dominios/gamificacao/logica/conquistas'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import type { Conquista } from '../logica/perfil'
import { ajudaDaConquista, nomeDaConquista } from './textoConquista'

const ICONES: Record<string, string> = {
  platina: 'fa-trophy',
  'primeiro-modulo': 'fa-shoe-prints',
  'pronto-para-jogar': 'fa-flag-checkered',
  'livro-riichi': 'fa-book',
  'livro-mcr': 'fa-book-open',
  'rank-adepto': 'fa-medal',
  'rank-especialista': 'fa-award',
  'primeira-vitoria': 'fa-star',
  'ron-10': 'fa-bullseye',
  'ron-20': 'fa-bullseye',
  'ron-50': 'fa-bullseye',
  'tsumo-10': 'fa-hand',
  mangan: 'fa-fire',
  haneman: 'fa-fire',
  baiman: 'fa-fire',
  sanbaiman: 'fa-fire',
  yakuman: 'fa-dragon',
  nagashi: 'fa-water',
  'primeiro-lugar': 'fa-crown',
  'primeiro-lugar-10': 'fa-ranking-star',
  'de-virada': 'fa-arrow-trend-up',
  'eclipse-partida': 'fa-moon',
  'eclipse-sombra': 'fa-circle-half-stroke',
  'eclipse-primeiro': 'fa-sun',
  'honba-8': 'fa-layer-group',
  'dora-flamejante': 'fa-fire-flame-curved',
  'mcr-partida': 'fa-users',
  'mcr-calculadora': 'fa-calculator',
  'foto-mao': 'fa-camera',
  'postar-redes': 'fa-share-nodes',
}

const GRUPOS: readonly Exclude<GrupoConquista, 'platina'>[] = [
  'partidas',
  'maos',
  'yaku',
  'yakuLocal',
  'eclipse',
  'mcr',
  'app',
  'tutorial',
]

/** Ícone das conquistas em série, pelo grupo ou pelo começo do id. */
function iconeDe({ id, grupo }: RegraConquista): string {
  if (ICONES[id]) return ICONES[id]
  if (grupo === 'maos') return 'fa-hand-sparkles'
  if (id.startsWith('mcr-fan-')) return 'fa-yin-yang'
  if (grupo === 'yaku') return 'fa-scroll'
  if (grupo === 'yakuLocal') return 'fa-house-flag'
  return 'fa-star'
}

/** Notas embaixo do título do grupo, com o que conta. */
const NOTAS: Partial<Record<GrupoConquista, string>> = {
  maos: 'profile.badges.handsNote',
  yaku: 'profile.badges.yakuNote',
  yakuLocal: 'profile.badges.localYakuNote',
}
const NIVEIS: readonly NivelConquista[] = ['bronze', 'prata', 'ouro', 'platina']

/**
 * Conquistas do Perfil: a contagem por nível, a Platina e os grupos (Partidas,
 * Mãos batidas, Yaku, Yaku locais, Eclipse, Mahjong Chinês, No app e Tutorial) que abrem e fecham, para a lista não
 * esticar o Perfil. As ganhas mostram a data, as outras o que falta.
 */
export default function ListaConquistas({ ganhas }: { ganhas: readonly Conquista[] }) {
  const { t, idioma, numero } = useI18n()
  const { euId } = useEu()
  const idTitulo = useId()
  const dataDe = (id: string) => ganhas.find((conquista) => conquista.id === id)?.data
  const formatarData = (iso: string) => new Intl.DateTimeFormat(idioma, { dateStyle: 'short' }).format(new Date(iso))
  const contar = (regras: readonly RegraConquista[]) => regras.filter(({ id }) => dataDe(id)).length

  const linha = (regra: RegraConquista) => {
    const { id, nivel } = regra
    const data = dataDe(id)
    const ajuda = ajudaDaConquista(id, t)
    const icone = iconeDe(regra)
    return (
      <li key={id} className={`perfil-conquista perfil-conquista--${nivel}${data ? ' perfil-conquista--ganha' : ''}`}>
        <i className={`fas ${icone} perfil-conquista__icone`} aria-hidden="true" />
        <div>
          <strong>{nomeDaConquista(id, t)}</strong>
          <span>
            {t(`profile.badges.tiers.${nivel}`)} · {data ? t('profile.badges.earned', { date: formatarData(data) }) : ajuda}
          </span>
        </div>
        {!data && <i className="fas fa-lock perfil-conquista__cadeado" role="img" aria-label={t('profile.badges.locked')} />}
      </li>
    )
  }

  return (
    <section className="perfil-cartao perfil-conquistas" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>
        {t('profile.badges.title')}
        <span>
          {numero(contar(CONQUISTAS))} / {numero(CONQUISTAS.length)}
        </span>
      </h2>
      <ul className="perfil-conquistas__niveis">
        {NIVEIS.map((nivel) => {
          const doNivel = CONQUISTAS.filter((regra) => regra.nivel === nivel)
          return (
            <li key={nivel} className={`perfil-nivel perfil-nivel--${nivel}`}>
              {t(`profile.badges.tiers.${nivel}`)}{' '}
              <strong>
                {numero(contar(doNivel))}/{numero(doNivel.length)}
              </strong>
            </li>
          )
        })}
      </ul>
      {!euId && <p className="perfil-conquistas__eu">{t('profile.badges.noMe')}</p>}

      <ul className="perfil-conquistas__lista">{CONQUISTAS.filter(({ grupo }) => grupo === 'platina').map(linha)}</ul>
      {GRUPOS.map((grupo) => {
        const doGrupo = CONQUISTAS.filter((regra) => regra.grupo === grupo)
        return (
          <details key={grupo} className="perfil-conquistas__grupo">
            <summary>
              {t(`profile.badges.groups.${grupo}`)}
              <span>
                {numero(contar(doGrupo))} / {numero(doGrupo.length)}
                <i className="fas fa-chevron-down" aria-hidden="true" />
              </span>
            </summary>
            {NOTAS[grupo] && <p className="perfil-conquistas__nota">{t(NOTAS[grupo])}</p>}
            <ul className="perfil-conquistas__lista">{doGrupo.map(linha)}</ul>
          </details>
        )
      })}
    </section>
  )
}
