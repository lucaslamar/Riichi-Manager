import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'
import { CHAVE_PATAMAR } from '@/dominios/centerpiece/logica/resumoPartida'
import { ESPERAS_MAO_SALVA, type EsperaMaoSalva } from '../../logica/maosSalvas'
import type { SeuJogo } from '../../logica/seuJogo'
import './maos-salvas.css'

const NOME_DA_ESPERA: Record<EsperaMaoSalva, string> = {
  ryanmen: 'discardAnalyzer.forms.ryanmen',
  kanchan: 'discardAnalyzer.forms.kanchan',
  penchan: 'discardAnalyzer.forms.penchan',
  shanpon: 'discardAnalyzer.forms.shanpon',
  tanki: 'discardAnalyzer.forms.tanki',
  outra: 'profile.yourGame.otherWait',
}

/** "Seu jogo" no Perfil e nas Estatísticas (spec gamificacao.md Goal 7). */
export function PainelSeuJogo({ jogo }: { jogo: SeuJogo }) {
  const { t, numero, idioma } = useI18n()
  const idEsperas = useId()
  const idYaku = useId()
  const porcento = (valor: number) => valor.toLocaleString(idioma, { style: 'percent' })
  const decimal = (valor: number) => valor.toLocaleString(idioma, { maximumFractionDigits: 1 })
  const { maior } = jogo
  const numeros: [string, string][] = [
    ['profile.yourGame.hands', numero(jogo.maos)],
    ['profile.yourGame.tsumo', porcento(jogo.tsumo)],
    ['profile.yourGame.riichi', porcento(jogo.riichi)],
    ['profile.yourGame.closed', porcento(jogo.fechadas)],
    ['profile.yourGame.averageHan', jogo.hanMedio === null ? '—' : decimal(jogo.hanMedio)],
    ['profile.yourGame.averagePoints', numero(Math.round(jogo.pontosMedios))],
    ['profile.yourGame.doraPerHand', decimal(jogo.doraMedia)],
    ['profile.yourGame.manganPlus', numero(jogo.manganOuMais)],
    ['profile.yourGame.hanemanPlus', numero(jogo.hanemanOuMais)],
    ['profile.yourGame.yakuman', numero(jogo.yakuman)],
  ]
  return (
    <div className="seu-jogo">
      <dl className="seu-jogo-numeros">
        {numeros.map(([chave, valor]) => (
          <div key={chave}>
            <dt>{t(chave)}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>

      <dl className="seu-jogo-destaques">
        <div>
          <dt>{t('profile.yourGame.biggest')}</dt>
          <dd>
            {[
              maior.limite && t(CHAVE_PATAMAR[maior.limite]),
              t('profile.savedHands.points', { points: numero(maior.pontos) }),
            ]
              .filter(Boolean)
              .join(' · ')}
          </dd>
        </div>
        {jogo.maisRaro && (
          <div>
            <dt>{t('profile.yourGame.rarest')}</dt>
            <dd>{nomeYakuExibido(jogo.maisRaro, idioma)}</dd>
          </div>
        )}
      </dl>

      {jogo.frequentes.length > 0 && (
        <section aria-labelledby={idYaku}>
          <h3 id={idYaku}>{t('profile.yourGame.topYaku')}</h3>
          <ol className="seu-jogo-yaku">
            {jogo.frequentes.map((yaku) => (
              <li key={yaku.nome}>
                <span>{nomeYakuExibido(yaku.nome, idioma)}</span>
                <span>{t('profile.yourGame.times', { count: yaku.vezes })}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby={idEsperas}>
        <h3 id={idEsperas}>{t('profile.yourGame.waits')}</h3>
        <ul className="seu-jogo-esperas">
          {ESPERAS_MAO_SALVA.filter((espera) => espera !== 'outra' || jogo.esperas.outra > 0).map(
            (espera) => {
              const quantas = jogo.esperas[espera]
              return (
                <li key={espera}>
                  <span>{t(NOME_DA_ESPERA[espera])}</span>
                  <span className="seu-jogo-barra" aria-hidden="true">
                    <span style={{ width: `${(quantas / jogo.maos) * 100}%` }} />
                  </span>
                  <span>{numero(quantas)}</span>
                </li>
              )
            },
          )}
        </ul>
      </section>
    </div>
  )
}
