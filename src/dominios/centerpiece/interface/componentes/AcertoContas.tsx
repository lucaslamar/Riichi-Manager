import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { acertoDoResultado, type Acerto } from '@/dominios/apostas/logica/acerto'
import { formatarDinheiro, type ConfigApostas } from '@/dominios/apostas/logica/apostas'
import type { Cadeira, ResultadoFinal } from '../../logica/partida'
import { useAviso } from '../hooks/useAviso'
import '../apostas.css'

interface PropsAcerto {
  linhas: readonly ResultadoFinal[]
  apostas: ConfigApostas
  nomeDe: (cadeira: Cadeira) => string
}

/** O acerto da partida com os textos prontos. */
function useAcerto({ linhas, apostas, nomeDe }: PropsAcerto) {
  const { t, idioma } = useI18n()
  const acerto = acertoDoResultado(linhas, apostas)
  const nome = (id: string) => nomeDe(Number(id) as Cadeira)
  const dinheiro = (centavos: number) => formatarDinheiro(centavos, idioma)
  const taxa = t('bets.summary', {
    value: dinheiro(apostas.valorPorUnidade),
    points: new Intl.NumberFormat(idioma).format(apostas.pontosPorUnidade),
  })
  const frase = (item: Acerto['transferencias'][number]) =>
    t('bets.pays', { payer: nome(item.de), amount: dinheiro(item.centavos), receiver: nome(item.para) })
  return { acerto, nome, dinheiro, taxa, frase }
}

/** "Quem paga quem", continuação da tabela do resultado. */
export function TransferenciasAcerto(props: PropsAcerto) {
  const { t } = useI18n()
  const { acerto, nome, dinheiro, taxa, frase } = useAcerto(props)

  return (
    <>
      <h3 className="apc-subtitulo">
        {t('bets.whoPaysWhom')} <span className="ptd-apoio">{taxa}</span>
      </h3>
      {acerto.transferencias.length === 0 ? (
        <p className="ptd-apoio apc-ninguem">{t('bets.noTransfers')}</p>
      ) : (
        <ul className="apc-transferencias">
          {acerto.transferencias.map((item) => (
            <li key={`${item.de}-${item.para}`} aria-label={frase(item)}>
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
    </>
  )
}

/** Compartilhar e a explicação da conta, com texto, junto dos outros botões da tela. */
export function AcoesAcerto(props: PropsAcerto) {
  const { t } = useI18n()
  const { aviso, mostrar } = useAviso()
  const [explicacaoAberta, setExplicacaoAberta] = useState(false)
  const { acerto, nome, dinheiro, taxa, frase } = useAcerto(props)
  const comSinal = (centavos: number) => `${centavos > 0 ? '+' : ''}${dinheiro(centavos)}`

  const compartilhar = async () => {
    const texto = [
      `${t('bets.settlement')} · ${taxa}`,
      ...(acerto.transferencias.length === 0 ? [t('bets.noTransfers')] : acerto.transferencias.map(frase)),
    ].join('\n')
    const resultado = await compartilharTexto(texto)
    if (resultado === 'copiado') mostrar(t('match.club.copied'))
    if (resultado === 'falhou') mostrar(t('match.club.shareFailed'))
  }

  return (
    <>
      <div className="ptd-acoes-folha apc-acoes">
        <button type="button" className="btn-contorno" onClick={() => setExplicacaoAberta(true)}>
          {t('bets.howTitle')}
        </button>
        <button type="button" className="btn-contorno" onClick={compartilhar}>
          {t('bets.share')}
        </button>
      </div>
      {explicacaoAberta && (
        <FolhaComoFoiCalculado
          acerto={acerto}
          taxa={taxa}
          apostas={props.apostas}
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
    </>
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
