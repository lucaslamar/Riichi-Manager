import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { Partida } from '@/dominios/centerpiece/logica/partida'
import { usePerfil } from '@/dominios/perfil/interface/usePerfil'
import { lerPerfisFantasma } from '@/dominios/perfil/persistencia/perfisFantasmaLocal'
import { yakuDoJogador } from '../logica/yakuDoJogador'
import '@/dominios/perfil/interface/maos-salvas/maos-salvas.css'

/**
 * Como o jogador costuma vencer, na tela dele no Ranking: os Yaku mais
 * frequentes e os patamares das mãos montadas na Calculadora. Some sem mão montada.
 */
export function SecaoYakuDoJogador({
  partidas,
  jogadorId,
  ehVoce,
}: {
  partidas: readonly Partida[]
  jogadorId: string
  ehVoce: boolean
}) {
  const { t, numero, idioma } = useI18n()
  const perfil = usePerfil()
  const avulsas = ehVoce ? (perfil?.maosMinhas ?? []) : (lerPerfisFantasma()[jogadorId] ?? [])
  const numeros = yakuDoJogador(partidas, jogadorId, avulsas)
  if (!numeros) return null
  const porcento = (valor: number) =>
    (valor / numeros.maos).toLocaleString(idioma, { style: 'percent' })
  const patamares: [string, number][] = [
    ['profile.yourGame.manganPlus', numeros.manganOuMais],
    ['profile.yourGame.hanemanPlus', numeros.hanemanOuMais],
    ['profile.yourGame.yakuman', numeros.yakuman],
  ]
  return (
    <section className="anl-card">
      <header className="anl-card-topo">
        <i className="fas fa-chart-pie" aria-hidden="true" />
        <h3>{t('stats.yaku.title')}</h3>
      </header>
      <div className="seu-jogo">
        <p className="mao-salva-ajuda">{t('stats.yaku.hands', { count: numeros.maos })}</p>
        {numeros.frequentes.length > 0 && (
          <ol className="seu-jogo-yaku">
            {numeros.frequentes.map(({ yaku, vezes }) => (
              <li key={yaku}>
                <span>{t(`profile.badges.yaku-${yaku}.name`)}</span>
                <span>
                  {t('profile.yourGame.times', { count: vezes })} · {porcento(vezes)}
                </span>
              </li>
            ))}
          </ol>
        )}
        <dl className="seu-jogo-numeros">
          {patamares.map(([chave, valor]) => (
            <div key={chave}>
              <dt>{t(chave)}</dt>
              <dd>{numero(valor)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
