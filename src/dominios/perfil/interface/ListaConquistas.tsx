import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { CONQUISTAS } from '@/dominios/gamificacao/logica/conquistas'
import type { Conquista } from '../logica/perfil'

const ICONES: Record<string, string> = {
  'primeiro-modulo': 'fa-shoe-prints',
  'pronto-para-jogar': 'fa-flag-checkered',
  'livro-riichi': 'fa-book',
  'livro-mcr': 'fa-book-open',
  'rank-adepto': 'fa-medal',
  'rank-especialista': 'fa-award',
}

/** Conquistas do Perfil: as ganhas com a data, as outras apagadas com o que falta. */
export default function ListaConquistas({ ganhas }: { ganhas: readonly Conquista[] }) {
  const { t, idioma, numero } = useI18n()
  const idTitulo = useId()
  const dataDe = (id: string) => ganhas.find((conquista) => conquista.id === id)?.data
  const formatarData = (iso: string) => new Intl.DateTimeFormat(idioma, { dateStyle: 'short' }).format(new Date(iso))
  const total = CONQUISTAS.filter(({ id }) => dataDe(id)).length

  return (
    <section className="perfil-cartao perfil-conquistas" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>
        {t('profile.badges.title')}
        <span>
          {numero(total)} / {numero(CONQUISTAS.length)}
        </span>
      </h2>
      <ul>
        {CONQUISTAS.map(({ id }) => {
          const data = dataDe(id)
          return (
            <li key={id} className={`perfil-conquista${data ? ' perfil-conquista--ganha' : ''}`}>
              <i className={`fas ${ICONES[id] ?? 'fa-star'} perfil-conquista__icone`} aria-hidden="true" />
              <div>
                <strong>{t(`profile.badges.${id}.name`)}</strong>
                <span>
                  {data ? t('profile.badges.earned', { date: formatarData(data) }) : t(`profile.badges.${id}.help`)}
                </span>
              </div>
              {!data && <i className="fas fa-lock perfil-conquista__cadeado" role="img" aria-label={t('profile.badges.locked')} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
