import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { acertoDoResultado, type Acerto } from '@/dominios/apostas/logica/acerto'
import { formatarDinheiro, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import { useAviso } from '../hooks/useAviso'
import '../apostas.css'

/** "Acerto de contas": saldo de cada um e quem paga quem, abaixo do resultado final. */
export default function CardAcertoContas({
  linhas,
  apostas,
  nomeDe,
  semSaldos = false,
}: {
  linhas: readonly ResultadoFinal[]
  apostas: ConfigApostas
  nomeDe: (cadeira: Cadeira) => string
  /** O saldo de cada um já aparece na linha do jogador (Confirmar resultado). */
  semSaldos?: boolean
}) {
  const { t, idioma } = useI18n()
  const { aviso, mostrar } = useAviso()
  const [explicacaoAberta, setExplicacaoAberta] = useState(false)
  const acerto = acertoDoResultado(linhas, apostas)
  const nome = (id: string) => nomeDe(Number(id) as Cadeira)
  const dinheiro = (centavos: number) => formatarDinheiro(centavos, apostas.moeda, idioma)
  const comSinal = (centavos: number) => `${centavos > 0 ? '+' : ''}${dinheiro(centavos)}`
  const taxa = t('bets.summary', {
    value: dinheiro(apostas.valorPorUnidade),
    points: new Intl.NumberFormat(idioma).format(apostas.pontosPorUnidade),
  })

  const compartilhar = async () => {
    const texto = [
      `${t('bets.settlement')} · ${taxa}`,
      ...(acerto.transferencias.length === 0
        ? [t('bets.noTransfers')]
        : acerto.transferencias.map((item) =>
            t('bets.pays', { payer: nome(item.de), amount: dinheiro(item.centavos), receiver: nome(item.para) }),
          )),
    ].join('\n')
    const resultado = await compartilharTexto(texto)
    if (resultado === 'copiado') mostrar(t('match.club.copied'))
    if (resultado === 'falhou') mostrar(t('match.club.shareFailed'))
  }

  return (
    <section className="card apc-card" aria-labelledby="apc-titulo">
      <div className="apc-cabecalho">
        <div>
          <h3 id="apc-titulo">{t('bets.settlement')}</h3>
          <p className="ptd-apoio">{taxa}</p>
        </div>
        <button
          type="button"
          className="ptd-btn-icone"
          aria-label={t('bets.howTitle')}
          onClick={() => setExplicacaoAberta(true)}
        >
          <i className="fas fa-circle-info" aria-hidden="true" />
        </button>
        <button type="button" className="ptd-btn-icone" aria-label={t('bets.share')} onClick={compartilhar}>
          <i className="fas fa-share-from-square" aria-hidden="true" />
        </button>
      </div>

      {!semSaldos && (
      <ul className="apc-saldos">
        {acerto.linhas.map((linha) => (
          <li key={linha.id}>
            <strong>{nome(linha.id)}</strong>
            <strong className={linha.centavos < 0 ? 'ptd-negativo' : linha.centavos > 0 ? 'ptd-positivo' : ''}>
              {comSinal(linha.centavos)}
            </strong>
          </li>
        ))}
      </ul>
      )}

      <h4 className="apc-subtitulo">{t('bets.whoPaysWhom')}</h4>
      {acerto.transferencias.length === 0 ? (
        <p className="ptd-apoio">{t('bets.noTransfers')}</p>
      ) : (
        <ul className="apc-transferencias">
          {acerto.transferencias.map((item) => (
            <li
              key={`${item.de}-${item.para}`}
              aria-label={t('bets.pays', { payer: nome(item.de), amount: dinheiro(item.centavos), receiver: nome(item.para) })}
            >
              <span className="apc-nomes" aria-hidden="true">
                <strong>{nome(item.de)}</strong>
                <i className="fas fa-arrow-right" />
                <strong>{nome(item.para)}</strong>
              </span>
              <strong aria-hidden="true">{dinheiro(item.centavos)}</strong>
            </li>
          ))}
        </ul>
      )}

      {explicacaoAberta && (
        <FolhaComoFoiCalculado
          acerto={acerto}
          taxa={taxa}
          apostas={apostas}
          nome={nome}
          dinheiro={comSinal}
          aoFechar={() => setExplicacaoAberta(false)}
        />
      )}
      {aviso && (
        <p className="ptd-aviso" role="status">
          {aviso}
        </p>
      )}
    </section>
  )
}

/** Os números desta partida: a taxa, a base, o arredondamento de cada um e o 1º com a diferença. */
function FolhaComoFoiCalculado({
  acerto,
  taxa,
  apostas,
  nome,
  dinheiro,
  aoFechar,
}: {
  acerto: Acerto
  taxa: string
  apostas: ConfigApostas
  nome: (id: string) => string
  dinheiro: (centavos: number) => string
  aoFechar: () => void
}) {
  const { t, idioma } = useI18n()
  const pontos = (valor: number) =>
    `${valor > 0 ? '+' : ''}${new Intl.NumberFormat(idioma).format(valor)}`
  const unidade = new Intl.NumberFormat(idioma).format(apostas.pontosPorUnidade)
  const primeiro = acerto.linhas[0]

  return (
    <Modal titulo={t('bets.howTitle')} aoFechar={aoFechar} rotuloFechar={t('actions.close')} tamanho="pequena">
      <div className="apc-explicacao">
        <p>{t('bets.howRate', { rate: taxa })}</p>
        <p>{t('bets.howBase')}</p>
        <p>{t('bets.howRound', { points: unidade })}</p>
        <table className="cfg-tabela-exemplo apc-tabela">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t('bets.colPlayer')}</span>
              </th>
              <th scope="col">{t('bets.colFinal')}</th>
              <th scope="col">{t('bets.colRounded')}</th>
              <th scope="col">{t('bets.colMoney')}</th>
            </tr>
          </thead>
          <tbody>
            {acerto.linhas.map((linha) => (
              <tr key={linha.id}>
                <th scope="row">{nome(linha.id)}</th>
                <td>{pontos(linha.pontos)}</td>
                <td>{pontos(linha.arredondado)}</td>
                <td>
                  <strong>{dinheiro(linha.centavos)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {primeiro && (
          <p>
            {t('bets.howFirst', {
              name: nome(primeiro.id),
              before: pontos(primeiro.pontos),
              after: pontos(primeiro.arredondado),
            })}
          </p>
        )}
        <p className="ptd-apoio">{t('bets.howRanking')}</p>
      </div>
    </Modal>
  )
}
