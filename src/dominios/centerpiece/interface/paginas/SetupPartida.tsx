import { useState } from 'react'
import { armazenamentoLocal } from '@/compartilhado/persistencia/armazenamento'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import SeletorJogador from '@/dominios/jogadores/interface/componentes/SeletorJogador'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { nomeExibido } from '@/dominios/jogadores/logica/jogadores'
import { alterarConfig, type ConfigMesa } from '../../logica/configMesa'
import { CADEIRAS, CADEIRAS_SANMA, KANJI_VENTO, ORDEM_VENTOS, sortearAssentos, type Cadeira } from '../../logica/partida'
import { carregarUltimaConfig, salvarUltimaConfig } from '../../persistencia/repositorioConfigMesa'
import CardAssento from '../componentes/CardAssento'
import ConfigMesaSheet from '../componentes/ConfigMesaSheet'
import ResumoRegrasCalculo from '../componentes/ResumoRegrasCalculo'
import { usePartidas } from '../hooks/usePartidas'
import { useConfigSanma } from '@/compartilhado/configuracoes/useConfigSanma'
import { useVarianteModulo } from '@/compartilhado/configuracoes/useVarianteModulo'
import { jogadoresDaVariante, type Variante } from '@/compartilhado/mahjong/variante'
import {
  apostasLigadas,
  apostasPadrao,
  formatarDinheiro,
  type ConfigApostas,
} from '@/dominios/apostas/logica/apostas'
import { tituloVento } from '../tituloVento'

/** Setup: tipo de partida, assentos 2×2, resumo das regras e "Iniciar mesa". */
export default function SetupPartida({
  aoVoltar,
  aoIniciar,
}: {
  aoVoltar: () => void
  aoIniciar: (id: string) => void
}) {
  const { t, numero, idioma } = useI18n()
  const { jogadores } = useJogadores()
  const { criar } = usePartidas()
  const [config, setConfig] = useState<ConfigMesa>(() => carregarUltimaConfig(armazenamentoLocal))
  const [assentos, setAssentos] = useState<(string | null)[]>([null, null, null, null])
  const [escolhendo, setEscolhendo] = useState<Cadeira | null>(null)
  const [regrasAbertas, setRegrasAbertas] = useState(false)
  // Aposta começa desligada em toda partida nova.
  const [apostas, setApostas] = useState<ConfigApostas>(() => apostasPadrao())
  const { regrasSanma } = useConfigSanma()
  const [variante, setVariante] = useVarianteModulo('partida')
  const sanma = variante === 'sanma'
  const lugares = jogadoresDaVariante(variante)
  const cadeiras = sanma ? CADEIRAS_SANMA : CADEIRAS
  // Sanma: pontos de partida e de retorno vêm das Regras de Sanma.
  const configDaMesa: ConfigMesa = sanma
    ? { ...config, pontosPartida: regrasSanma.pontosIniciais, pontosRetorno: regrasSanma.pontosRetorno }
    : config
  const trocarVariante = (nova: Variante) => {
    setVariante(nova)
    // A cadeira do Norte não existe no Sanma: quem estava nela sai.
    if (nova === 'sanma') setAssentos((atuais) => atuais.map((id, indice) => (indice === 3 ? null : id)))
  }

  const preenchidos = cadeiras.map((cadeira) => assentos[cadeira]).filter((id): id is string => id !== null)
  const completos = preenchidos.length === lugares
  const nomeDe = (id: string | null) => {
    const jogador = jogadores.find((item) => item.id === id)
    return jogador ? nomeExibido(jogador) : null
  }

  const iniciar = () => {
    if (!completos) return
    salvarUltimaConfig(armazenamentoLocal, config)
    const ids = (sanma ? [...preenchidos, ''] : preenchidos) as unknown as readonly [string, string, string, string]
    aoIniciar(
      criar(
        configDaMesa,
        ids,
        ids.map((id) => nomeDe(id) ?? ''),
        sanma ? { regras: regrasSanma } : undefined,
        apostasLigadas(apostas) ? apostas : undefined,
      ),
    )
  }

  return (
    <section className="ptd-setup">
      <TituloTela titulo={t('match.setup.title')} aoVoltar={aoVoltar} />

      <div className="ptd-segmentos" role="group" aria-label={t('tableConfig.gameType')}>
        {(['leste', 'hanchan'] as const).map((tipo) => (
          <button
            key={tipo}
            type="button"
            className={`ptd-segmento${config.tipoPartida === tipo ? ' ptd-segmento--ativo' : ''}`}
            aria-pressed={config.tipoPartida === tipo}
            onClick={() => {
              if (config.tipoPartida !== tipo) setConfig(alterarConfig(config, { tipoPartida: tipo }))
            }}
          >
            {t(tipo === 'leste' ? 'tableConfig.gameEast' : 'tableConfig.gameHanchan')}
          </button>
        ))}
      </div>

      <div className={`ptd-assentos${sanma ? ' ptd-assentos--sanma' : ''}`}>
        {cadeiras.map((cadeira) => {
          const nome = nomeDe(assentos[cadeira])
          const vento = t(`winds.${['east', 'south', 'west', 'north'][cadeira]}`)
          return (
            <CardAssento
              key={cadeira}
              cadeira={cadeira}
              principal={nome ?? t('match.setup.assign')}
              ocupado={!!nome}
              rotulo={t(nome ? 'match.setup.seatFilled' : 'match.setup.seatEmpty', {
                wind: vento,
                name: nome ?? '',
              })}
              aoTocar={() => setEscolhendo(cadeira)}
            />
          )
        })}
      </div>

      <button
        type="button"
        className="btn-contorno ptd-btn-largo"
        disabled={!completos}
        onClick={() =>
          setAssentos(sanma ? [...sortearAssentos(assentos.slice(0, 3), Math.random), null] : sortearAssentos(assentos, Math.random))
        }
      >
        <i className="fas fa-shuffle" aria-hidden="true" />
        {t('match.setup.randomSeats')}
      </button>

      <button type="button" className="ptd-resumo-regras" onClick={() => setRegrasAbertas(true)}>
        <span>
          <strong>
            {/* Sempre diz quantos jogadores: 4 é o padrão. */}
            {`${t(sanma ? 'sanma.variante3' : 'sanma.variante4')} · `}
            {t(`tableConfig.presets.${config.preset}`)}
          </strong>
          <span className="ptd-apoio">
            {t('match.setup.rulesSummary', {
              start: numero(configDaMesa.pontosPartida),
              target: numero(configDaMesa.pontosRetorno),
              uma: sanma
                ? regrasSanma.uma.slice(0, 2).join('/')
                : config.uma.tipo === 'fixa'
                  ? config.uma.valores.slice(0, 2).join('/')
                  : t('tableConfig.umaFloating'),
            })}
          </span>
          <ResumoRegrasCalculo regras={config.regrasCalculo} className="ptd-apoio" />
          {apostasLigadas(apostas) && (
            <span className="ptd-apoio">
              {`${t('bets.title')} · ${t('bets.summary', { value: formatarDinheiro(apostas.valorPorUnidade, idioma), points: numero(apostas.pontosPorUnidade) })}`}
            </span>
          )}
        </span>
        <i className="fas fa-wrench" aria-hidden="true" />
        <span className="sr-only">{t('tableConfig.title')}</span>
      </button>

      <div className="ptd-rodape-fixo">
        <button type="button" className="btn-primario ptd-btn-largo" disabled={!completos} onClick={iniciar}>
          {t('match.setup.start')}
        </button>
      </div>

      {escolhendo !== null && (
        <SeletorJogador
          titulo={tituloVento(
            t(`winds.${['east', 'south', 'west', 'north'][escolhendo]}`),
            KANJI_VENTO[ORDEM_VENTOS[escolhendo]],
          )}
          idsEscolhidos={preenchidos}
          aoFechar={() => setEscolhendo(null)}
          // Tocar em quem já está na mesa tira essa pessoa do lugar; o lugar fica livre.
          aoDesmarcar={(jogadorId) => {
            const proximos = assentos.map((id) => (id === jogadorId ? null : id))
            setAssentos(proximos)
            // O próximo escolhido entra no primeiro vento vazio, na ordem.
            setEscolhendo(cadeiras.find((cadeira) => proximos[cadeira] === null) ?? escolhendo)
          }}
          rotuloEscolhido={(jogadorId) =>
            t(`winds.${['east', 'south', 'west', 'north'][assentos.indexOf(jogadorId)]}`)
          }
          aoEscolher={(jogador) => {
            // Começa pelo vento que foi tocado, se estiver vazio. Depois segue o primeiro
            // vento vazio, na ordem 東 → 南 → 西 → 北. Com a mesa cheia, troca quem está
            // no lugar tocado.
            const vazios = cadeiras.filter((cadeira) => assentos[cadeira] === null)
            const alvo = assentos[escolhendo] === null ? escolhendo : (vazios[0] ?? escolhendo)
            const proximos = assentos.map((id, indice) => (indice === alvo ? jogador.id : id))
            setAssentos(proximos)
            // A folha segue aberta enquanto houver vento vazio.
            const seguinte = cadeiras.find((cadeira) => proximos[cadeira] === null)
            setEscolhendo(seguinte ?? null)
          }}
        />
      )}

      {regrasAbertas && (
        <ConfigMesaSheet
          inicial={config}
          variante={variante}
          aoMudarVariante={trocarVariante}
          aoFechar={() => setRegrasAbertas(false)}
          apostas={apostas}
          aoConcluir={(nova, novasApostas) => {
            setConfig(nova)
            if (novasApostas) setApostas(novasApostas)
            setRegrasAbertas(false)
          }}
        />
      )}
    </section>
  )
}
