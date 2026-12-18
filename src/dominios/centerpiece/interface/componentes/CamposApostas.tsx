import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import {
  apostasValidas,
  ATALHOS_VALOR,
  casasDaMoeda,
  formatarDinheiro,
  MOEDAS,
  type ConfigApostas,
} from '@/dominios/apostas/logica/apostas'
import { estimarApostas, type BaseEstimativa } from '@/dominios/apostas/logica/acerto'
import BotoesOpcao from './BotoesOpcao'
import '../apostas.css'

/** "1,5" ou "1.5" na menor unidade da moeda; vazio ou inválido vira 0, que bloqueia salvar. */
function lerValor(texto: string, casas: number): number {
  const numero = Number(texto.trim().replace(',', '.'))
  return texto.trim() !== '' && Number.isFinite(numero) ? Math.round(numero * 10 ** casas) : 0
}

/** Liga a aposta e diz quanto vale cada N pontos. Inválido mostra o aviso e bloqueia salvar. */
export default function CamposApostas({
  apostas,
  aoMudar,
  base,
}: {
  apostas: ConfigApostas
  aoMudar: (apostas: ConfigApostas) => void
  /** Regras da mesa para a estimativa. Sem elas (partida já jogada), não há estimativa. */
  base?: BaseEstimativa
}) {
  const { t, idioma } = useI18n()
  const casas = casasDaMoeda(apostas.moeda)
  const textoDoValor = (valor: number, casasMoeda = casas) =>
    new Intl.NumberFormat(idioma, {
      minimumFractionDigits: casasMoeda,
      maximumFractionDigits: casasMoeda,
      useGrouping: false,
    }).format(valor / 10 ** casasMoeda)
  const [textoPontos, setTextoPontos] = useState(String(apostas.pontosPorUnidade))
  const [textoValor, setTextoValor] = useState(textoDoValor(apostas.valorPorUnidade))
  const moedas = MOEDAS.includes(apostas.moeda as (typeof MOEDAS)[number]) ? MOEDAS : [...MOEDAS, apostas.moeda]

  const mudarValor = (valorPorUnidade: number) => {
    setTextoValor(textoDoValor(valorPorUnidade))
    aoMudar({ ...apostas, valorPorUnidade })
  }

  return (
    <div className="apc-campos">
      <div className="linha-regra">
        <div className="texto-regra">
          <strong>{t('bets.title')}</strong>
          <span>{t('bets.enableHelp')}</span>
        </div>
        <BotoesOpcao<'sim' | 'nao'>
          rotulo={t('bets.title')}
          valor={apostas.ativa ? 'sim' : 'nao'}
          aoEscolher={(escolha) => aoMudar({ ...apostas, ativa: escolha === 'sim' })}
          opcoes={[
            { valor: 'sim', rotulo: t('tableConfig.yes') },
            { valor: 'nao', rotulo: t('tableConfig.no') },
          ]}
        />
      </div>

      {apostas.ativa && (
        <>
          {/* Jogo responsável: aparece assim que liga, antes da taxa. */}
          <div className="apc-aviso" role="note">
            <strong>
              <i className="fas fa-circle-exclamation" aria-hidden="true" /> {t('bets.noticeTitle')}
            </strong>
            <p>{t('bets.noticeBody')}</p>
            {base && <p>{t('bets.noticeEstimate')}</p>}
          </div>
          <div className="apc-taxa">
            <label className="cfg-campo">
              <span className="cfg-campo-rotulo">{t('bets.every')}</span>
              <input
                className="cfg-entrada"
                type="number"
                inputMode="numeric"
                min={1}
                step={100}
                value={textoPontos}
                aria-invalid={!(apostas.pontosPorUnidade > 0)}
                onChange={(evento) => {
                  setTextoPontos(evento.target.value)
                  const numero = Number(evento.target.value)
                  aoMudar({
                    ...apostas,
                    pontosPorUnidade: evento.target.value.trim() !== '' && Number.isInteger(numero) ? numero : 0,
                  })
                }}
              />
            </label>
            <label className="cfg-campo">
              <span className="cfg-campo-rotulo">{t('bets.worth')}</span>
              <input
                className="cfg-entrada"
                type="text"
                inputMode="decimal"
                value={textoValor}
                aria-invalid={!(apostas.valorPorUnidade > 0)}
                onChange={(evento) => {
                  setTextoValor(evento.target.value)
                  aoMudar({ ...apostas, valorPorUnidade: lerValor(evento.target.value, casas) })
                }}
              />
            </label>
            <label className="cfg-campo">
              <span className="cfg-campo-rotulo">{t('bets.currency')}</span>
              <select
                className="cfg-entrada"
                value={apostas.moeda}
                onChange={(evento) => {
                  const moeda = evento.target.value
                  const novasCasas = casasDaMoeda(moeda)
                  const valorPorUnidade = lerValor(textoValor, novasCasas)
                  setTextoValor(textoDoValor(valorPorUnidade, novasCasas))
                  aoMudar({ ...apostas, moeda, valorPorUnidade })
                }}
              >
                {moedas.map((moeda) => (
                  <option key={moeda} value={moeda}>
                    {moeda}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="cfg-campo">
            <span className="cfg-campo-rotulo">{t('bets.presets')}</span>
            <BotoesOpcao<number>
              rotulo={t('bets.presets')}
              valor={apostas.valorPorUnidade}
              aoEscolher={mudarValor}
              opcoes={ATALHOS_VALOR.map((valor) => ({
                valor,
                rotulo: formatarDinheiro(valor, apostas.moeda, idioma),
              }))}
            />
          </div>

          {apostasValidas(apostas) ? (
            <>
              <p className="cfg-ajuda">
                {t('bets.summary', {
                  value: formatarDinheiro(apostas.valorPorUnidade, apostas.moeda, idioma),
                  points: new Intl.NumberFormat(idioma).format(apostas.pontosPorUnidade),
                })}
              </p>
              {base && <EstimativaApostas base={base} apostas={apostas} />}
            </>
          ) : (
            <p className="apc-erro" role="alert">
              {t('bets.invalid')}
            </p>
          )}
        </>
      )}
    </div>
  )
}

/** Antes de jogar: quanto pode sair do bolso, com as regras e a taxa desta mesa. */
function EstimativaApostas({ base, apostas }: { base: BaseEstimativa; apostas: ConfigApostas }) {
  const { t, idioma } = useI18n()
  const estimativa = estimarApostas(base, apostas)
  const dinheiro = (centavos: number) => formatarDinheiro(centavos, apostas.moeda, idioma)
  return (
    <div className="apc-estimativa">
      <strong>{t('bets.estimateTitle')}</strong>
      <ul>
        <li>
          <span>{t('bets.estimateFourth')}</span>
          <strong className="ptd-negativo">{`−${dinheiro(estimativa.pagaQuarto)}`}</strong>
        </li>
        <li>
          <span>{t('bets.estimateDouble')}</span>
          <strong className="ptd-negativo">{`−${dinheiro(estimativa.pagaDoubleYakuman)}`}</strong>
        </li>
        <li>
          <span>{t('bets.estimateFirst', { points: new Intl.NumberFormat(idioma).format(40000) })}</span>
          <strong className="ptd-positivo">{`+${dinheiro(estimativa.recebePrimeiro)}`}</strong>
        </li>
      </ul>
      <p className="cfg-ajuda">{t('bets.estimateHelp')}</p>
    </div>
  )
}
