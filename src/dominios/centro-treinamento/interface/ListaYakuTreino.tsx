import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'

/**
 * Lista de Yaku no jeito do resultado da Calculadora (cartões com o nome e o han).
 * Sem o han (null), só o nome: nos Pontos, antes de responder. Fica dentro de um
 * `.modal-resultado`, que traz as cores e o CSS da Calculadora.
 */
export function ListaYakuTreino({ linhas }: { linhas: [string, number | null][] }) {
  const { t, idioma } = useI18n()
  return (
    <>
      <div className="divisor-resultado" />
      <div className="rotulo-lista-resultado">{t('calculator.yakuHeading')}</div>
      <ul className="lista-yaku treino-lista-yaku">
        {linhas.map(([nome, han]) => (
          <li key={nome} className="chip-yaku">
            <span className="chip-yaku__botao">
              <span className="chip-yaku__rotulo">{nomeYakuExibido(nome, idioma)}</span>
              {han !== null && <strong>{t('calculator.hanCount', { count: han })}</strong>}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
