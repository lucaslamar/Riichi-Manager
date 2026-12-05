import { useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { ContadorOpcao } from '@/dominios/calculadora-mao/interface/finalizacao-mao/componentes/ContadorOpcao'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'
import { PONTOS_DOS_YAKU, yakuCertos } from '../logica/batida'
import type { Batida, PerguntaDosYaku, RespostaYaku as Resposta } from '../logica/tipos'
import { ListaYakuTreino } from './ListaYakuTreino'
import { ModalEtapa, type TomEtapa } from './ModalEtapa'
import { ModalMarcarYaku } from './ModalMarcarYaku'

type EstadoItem = 'marcado' | 'certo' | 'faltou' | 'errado'

const ICONE: Record<EstadoItem, string | null> = {
  marcado: null,
  certo: 'fa-check',
  faltou: 'fa-plus',
  errado: 'fa-xmark',
}

/** Para o leitor de tela, depois de responder. */
const ROTULO_DO_ITEM: Record<EstadoItem, string | null> = {
  marcado: null,
  certo: 'training.feedback.yakuRight',
  faltou: 'training.feedback.yakuMissed',
  errado: 'training.feedback.yakuWrong',
}

/** Como na finalização da Calculadora: até 13 doras na mão. */
const MAXIMO_DE_DORAS = 13

/**
 * Os Yaku marcados aparecem em cartões, e o "Marcar Yaku" abre a folha com a
 * lista (como a de escolher jogador). As doras são um contador só, o "Doras na
 * mão" rosa da finalização da Calculadora (Dora, Ura-dora e Aka dora somados).
 * Depois de responder, cada Yaku mostra se estava certo, faltou marcar ou não
 * tem, e um resumo diz o que errou (pedido do usuário em 03/12/2026). É a
 * primeira etapa do Calcular pontos, e o desafio de Yaku do Desafio do dia,
 * que troca o título da folha e põe o próprio XP no topo dela (`folha`).
 */
export function RespostaYaku({
  batida,
  pergunta,
  resposta,
  aoResponder,
  rotuloSeguir,
  aoSeguir,
  folha,
}: {
  /** A mão, repetida no topo da folha de marcar Yaku. */
  batida?: Batida
  pergunta: PerguntaDosYaku
  resposta: Resposta | null
  aoResponder: (resposta: Resposta) => void
  /** O botão da folha do resultado, que leva à próxima etapa. */
  rotuloSeguir: string
  aoSeguir: () => void
  folha?: { titulo: string; tom: TomEtapa; topo: ReactNode }
}) {
  const { t, idioma } = useI18n()
  const [marcados, setMarcados] = useState<string[]>([])
  const [doras, setDoras] = useState(0)
  const [aberta, setAberta] = useState(false)
  const atual = resposta ?? { yaku: marcados, doras }
  const certa = pergunta.resposta
  const ordem = (nome: string) => pergunta.opcoes.indexOf(nome)

  // Antes de responder: os marcados. Depois: os marcados e os que faltaram, na ordem da lista.
  const itens: [string, EstadoItem][] = resposta
    ? [...new Set([...certa.yaku, ...resposta.yaku])]
        .sort((um, outro) => ordem(um) - ordem(outro))
        .map((nome) => [
          nome,
          certa.yaku.includes(nome) ? (resposta.yaku.includes(nome) ? 'certo' : 'faltou') : 'errado',
        ])
    : marcados.map((nome) => [nome, 'marcado'])
  const alternar = (nome: string) =>
    setMarcados((atuais) =>
      (atuais.includes(nome) ? atuais.filter((outro) => outro !== nome) : [...atuais, nome]).sort(
        (um, outro) => ordem(um) - ordem(outro),
      ),
    )
  const dorasErradas = resposta !== null && resposta.doras !== certa.doras
  const lista = (nomes: string[]) => nomes.map((nome) => nomeYakuExibido(nome, idioma)).join(', ')
  const faltaram = itens.filter(([, estado]) => estado === 'faltou').map(([nome]) => nome)
  const sobraram = itens.filter(([, estado]) => estado === 'errado').map(([nome]) => nome)

  return (
    <div className="treino-resposta-yaku">
      <div className="modal-resultado treino-cartao-yaku">
        <div className="rotulo-lista-resultado">{t('calculator.yakuHeading')}</div>
        {itens.length > 0 && (
          <ul className="lista-yaku treino-lista-yaku">
            {itens.map(([nome, estado]) => (
              <li key={nome} className={`chip-yaku treino-chip-yaku ${estado}`}>
                <span className="chip-yaku__botao">
                  <span className="chip-yaku__rotulo">{nomeYakuExibido(nome, idioma)}</span>
                  {ICONE[estado] && <i className={`fas ${ICONE[estado]}`} aria-hidden="true" />}
                  {ROTULO_DO_ITEM[estado] && <span className="sr-only">{t(ROTULO_DO_ITEM[estado])}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {!resposta && (
          <button type="button" className="btn-contorno treino-botao-marcar-yaku" onClick={() => setAberta(true)}>
            <i className="fas fa-list-check" aria-hidden="true" />{' '}
            {t(marcados.length > 0 ? 'training.yaku.edit' : 'training.yaku.mark')}
          </button>
        )}
      </div>
      <div className={`treino-contador-doras${dorasErradas ? ' errado' : ''}`}>
        <ContadorOpcao
          className="contador-dora-manual"
          rotulo={<span>{t('calculator.manualDora')}</span>}
          rotuloMenos={`${t('calculator.manualDora')} -`}
          rotuloMais={`${t('calculator.manualDora')} +`}
          valor={atual.doras}
          anunciarValor
          desabilitarMenos={resposta !== null || atual.doras === 0}
          desabilitarMais={resposta !== null || atual.doras === MAXIMO_DE_DORAS}
          aoDiminuir={() => setDoras((valor) => valor - 1)}
          aoAumentar={() => setDoras((valor) => valor + 1)}
        />
      </div>
      {resposta && (
        <ModalEtapa
          titulo={
            folha?.titulo ??
            (yakuCertos(certa, resposta)
              ? t('training.points.toastYakuRight', { n: PONTOS_DOS_YAKU })
              : t('training.points.toastYakuWrong'))
          }
          tom={folha?.tom ?? (yakuCertos(certa, resposta) ? 'certa' : 'errada')}
          rotuloSeguir={rotuloSeguir}
          aoSeguir={aoSeguir}
        >
          {folha?.topo}
          {yakuCertos(certa, resposta) ? (
            <p>{t('training.yaku.right')}</p>
          ) : (
            <ul className="treino-erros-etapa">
              {faltaram.length > 0 && <li>{t('training.yaku.missed', { list: lista(faltaram) })}</li>}
              {sobraram.length > 0 && <li>{t('training.yaku.extra', { list: lista(sobraram) })}</li>}
              {dorasErradas && <li>{t('training.yaku.dorasWere', { n: certa.doras })}</li>}
            </ul>
          )}
          <div className="modal-resultado">
            <ListaYakuTreino linhas={certa.yaku.map((nome) => [nome, null])} />
          </div>
        </ModalEtapa>
      )}
      {!resposta && (
        <button
          type="button"
          className="treino-botao-principal treino-confirmar"
          disabled={marcados.length === 0}
          onClick={() => aoResponder({ yaku: marcados, doras })}
        >
          {t('training.session.confirm')}
        </button>
      )}
      {aberta && (
        <ModalMarcarYaku
          batida={batida}
          opcoes={pergunta.opcoes}
          marcados={marcados}
          aoAlternar={alternar}
          aoFechar={() => setAberta(false)}
        />
      )}
    </div>
  )
}
