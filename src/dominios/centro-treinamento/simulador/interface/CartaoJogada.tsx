import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { LeituraAprender } from '../../interface/LeituraAprender'
import type { Cor, Jogada } from '../logica/jogo'

/** A cor também tem ícone, para quem não distingue as cores. */
const ICONE_DA_COR: Record<Cor, string> = { verde: '✓', amarelo: '~', vermelho: '✕' }

const tokens = (pedras: readonly string[]) => pedras.map((pedra) => `[${pedra}]`).join('')

/** O texto da correção: o que o descarte deixou e, se não foi a melhor, qual era. */
function mensagem(
  traduzir: ReturnType<typeof useI18n>['t'],
  { cor, escolhida, melhor }: Jogada,
): string {
  const valores = {
    tile: escolhida.pedra,
    n: escolhida.total,
    best: melhor.pedra,
    bestN: melhor.total,
  }
  return traduzir(`training.simulator.feedback.${cor}`, valores)
}

/**
 * Um descarte no histórico: a cor com o ícone, a pedra, o shanten e as pedras
 * úteis que ficaram, que abrem em imagens. Avisa o tenpai (com a espera) e o furiten.
 */
export function CartaoJogada({ jogada, numero }: { jogada: Jogada; numero: number }) {
  const { t } = useI18n()
  const { cor, escolhida, espera, furiten } = jogada
  return (
    <li className={`sim-jogada ${cor}`}>
      <span className="sim-jogada-icone" aria-hidden="true">
        {ICONE_DA_COR[cor]}
      </span>
      <div className="sim-jogada-corpo">
        <p className="sim-jogada-topo">
          <strong>{t(`training.simulator.feedback.${cor}Label`)}</strong>
          <span>{t('training.simulator.turnShort', { n: numero })}</span>
        </p>
        <p>
          <TextoComPedras texto={mensagem(t, jogada)} />
        </p>
        <p className="sim-jogada-meta">
          {rotuloShanten(t, escolhida.shanten)} ·{' '}
          {t('training.feedback.usefulCount', { n: escolhida.total })}
        </p>
        {espera && (
          <p className="sim-jogada-tenpai">
            <TextoComPedras
              texto={t('training.simulator.feedback.tenpai', { tiles: tokens(espera.pedras) })}
            />
            {' · '}
            {t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${espera.forma}`) })}
          </p>
        )}
        {furiten.length > 0 && (
          <p className="sim-jogada-furiten">
            <i className="fas fa-triangle-exclamation" aria-hidden="true" />{' '}
            <TextoComPedras
              texto={t('training.simulator.feedback.furiten', { tiles: tokens(furiten) })}
            />
          </p>
        )}
        {escolhida.uteis.length > 0 && (
          <details className="sim-jogada-uteis">
            <summary>{t('training.simulator.feedback.useful', { n: escolhida.total })}</summary>
            <ul className="treino-uteis">
              {escolhida.uteis.map(({ pedra, restantes }) => (
                <li
                  key={pedra}
                  aria-label={t('training.feedback.remaining', {
                    tile: nomePedraAcessivel(pedra),
                    n: restantes,
                  })}
                >
                  <PedraYaku pedra={pedra} />
                  <span aria-hidden="true">×{restantes}</span>
                </li>
              ))}
            </ul>
            <LeituraAprender mao={jogada.mao} descarte={escolhida.pedra} total={escolhida.total} completa={false} />
          </details>
        )}
      </div>
    </li>
  )
}
