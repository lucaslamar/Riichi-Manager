import { useEffect, useMemo, useRef, useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { CartaoFeedback } from '@/dominios/centro-treinamento/interface/CartaoFeedback'
import { MaoTreino } from '@/dominios/centro-treinamento/interface/MaoTreino'
import { RespostaDescarte } from '@/dominios/centro-treinamento/interface/RespostaDescarte'
import { RespostaEsperas } from '@/dominios/centro-treinamento/interface/RespostaEsperas'
import { RespostaShanten } from '@/dominios/centro-treinamento/interface/RespostaShanten'
import type { RespostaDada } from '@/dominios/centro-treinamento/interface/useTreino'
import { notaDaResposta, perguntaDaMao } from '@/dominios/centro-treinamento/logica/sessao'
import type { RespostaTreino } from '@/dominios/centro-treinamento/logica/tipos'
import { QUADRADO, tempoCurto } from '@/dominios/desafio-diario/logica/desafio'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { eventoDoDesafioAmigo, lerDesafio, textoDoResultado, type DesafioAmigo } from '../logica/link'
import '@/dominios/centro-treinamento/interface/treino.css'
import '@/dominios/desafio-diario/interface/desafio.css'

const resultadoDaNota = (nota: number) => (nota === 1 ? 'certa' : nota > 0 ? 'aceitavel' : 'errada')

/** "Enviar resultado": o resultado curto no formato do Desafio do dia, de volta para quem desafiou. */
function BotaoEnviarResultado({ desafio, resposta, tempoMs }: { desafio: DesafioAmigo; resposta: RespostaDada; tempoMs: number }) {
  const { t, numero } = useI18n()
  const [aviso, setAviso] = useState<'copiado' | 'falhou' | null>(null)
  const enviar = async () => {
    const titulo = desafio.nome
      ? t('friendChallenge.share.titleFrom', { name: desafio.nome })
      : t('friendChallenge.share.title')
    const nota = t('daily.result.score', { score: numero(resposta.nota), total: numero(1) })
    const texto = textoDoResultado(titulo, nota, tempoCurto(tempoMs), QUADRADO[resultadoDaNota(resposta.nota)])
    const resultado = await compartilharTexto(texto)
    setAviso(resultado === 'copiado' || resultado === 'falhou' ? resultado : null)
  }
  return (
    <div className="desafio-compartilhar">
      <button type="button" className="desafio-botao-secundario" onClick={enviar}>
        <i className="fas fa-share-nodes" aria-hidden="true" /> {t('friendChallenge.sendResult')}
      </button>
      <p className="desafio-compartilhar-aviso" role="status">
        {aviso && t(aviso === 'copiado' ? 'daily.share.copied' : 'daily.share.failed')}
      </p>
    </div>
  )
}

/**
 * Quem abre o link de um amigo: a mesma mão, as respostas e a correção do
 * Treino, com "Fulano desafiou você" em cima. Link com algo errado mostra o
 * motivo e o caminho de volta, nunca uma tela quebrada.
 */
export function TelaDesafioAmigo({ hash, aoSair }: { hash: string; aoSair: () => void }) {
  const { t } = useI18n()
  useVoltarPorDeslize(aoSair)
  const leitura = useMemo(() => lerDesafio(hash), [hash])
  const pergunta = useMemo(
    () => (leitura.ok ? perguntaDaMao(leitura.desafio.tipo, { mao: leitura.desafio.mao }) : null),
    [leitura],
  )
  const [respondida, setRespondida] = useState<RespostaDada | null>(null)
  const [tempoMs, setTempoMs] = useState(0)
  const inicio = useRef(Date.now())

  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    enunciadoRef.current?.focus()
  }, [])

  const titulo = <TituloTela titulo={t('friendChallenge.title')} aoVoltar={aoSair} />

  if (!leitura.ok || !pergunta) {
    return (
      <section className="ptd-inicio treino desafio">
        {titulo}
        <div className="desafio-erro" role="alert">
          <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
            {t('friendChallenge.errors.title')}
          </h2>
          <p>{t(`friendChallenge.errors.${leitura.ok ? 'mao' : leitura.erro}`)}</p>
          <p className="treino-dica">{t('friendChallenge.errors.help')}</p>
          <button type="button" className="treino-botao-principal" onClick={aoSair}>
            {t('friendChallenge.errors.back')}
          </button>
        </div>
      </section>
    )
  }

  const { desafio } = leitura
  const responder = (resposta: RespostaTreino) => {
    if (respondida) return
    const nota = notaDaResposta(pergunta, resposta)
    const xp = nota === 1 ? ganharXp([eventoDoDesafioAmigo(desafio)]) : 0
    setTempoMs(Date.now() - inicio.current)
    setRespondida({ resposta, certa: nota === 1, nota, xp, bonus: 0 })
  }

  const descarte = pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten'
  return (
    <section className={`ptd-inicio treino desafio ${descarte ? 'treino-descarte' : ''}`}>
      {titulo}
      <p className="desafio-aviso">
        <i className="fas fa-handshake" aria-hidden="true" />{' '}
        {desafio.nome ? t('friendChallenge.from', { name: desafio.nome }) : t('friendChallenge.fromSomeone')}
      </p>
      <div className="treino-pergunta">
        <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
          {t(`training.modes.${desafio.tipo}.question`)}
        </h2>
        <p className="treino-dica">{t(`training.modes.${desafio.tipo}.hint`)}</p>
        {(pergunta.tipo === 'shanten' || pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') && (
          <MaoTreino mao={pergunta.mao} />
        )}
      </div>
      <div>
        {(pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten') && (
          <RespostaDescarte
            pergunta={pergunta}
            resposta={respondida ? (respondida.resposta as string) : null}
            aoResponder={responder}
          />
        )}
        {pergunta.tipo === 'shanten' && (
          <RespostaShanten
            resposta={respondida ? (respondida.resposta as number) : null}
            certa={pergunta.resposta}
            aoResponder={responder}
          />
        )}
        {(pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') && (
          <RespostaEsperas
            resposta={respondida ? (respondida.resposta as string[]) : null}
            certas={pergunta.resposta}
            aoResponder={responder}
          />
        )}
      </div>
      {respondida && (
        <CartaoFeedback
          pergunta={pergunta}
          resposta={respondida}
          aoAvancar={aoSair}
          rotuloSeguir={t('friendChallenge.finish')}
          topo={
            <>
              {respondida.xp > 0 && <p className="treino-xp">{t('training.feedback.xp', { n: respondida.xp })}</p>}
              <BotaoEnviarResultado desafio={desafio} resposta={respondida} tempoMs={tempoMs} />
            </>
          }
        />
      )}
    </section>
  )
}
