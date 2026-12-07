import { useId, useState } from 'react'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { ResultadoMao } from '@/compartilhado/mahjong/pontuacao'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import {
  AVISO_MAOS_SALVAS,
  LIMITE_MAOS_SALVAS,
  maoSalvaDoResultado,
  TAMANHO_MAXIMO_NOTA,
  TIPOS_MAO_SALVA,
  type TipoMaoSalva,
} from '../../logica/maosSalvas'
import { eventosDaMaoSalva } from '../../logica/seuJogo'
import { novoIdDeMao, salvarMaoNoPerfil } from '../../persistencia/maosSalvasLocal'
import { ganharXp } from '../../persistencia/xpLocal'
import { usePerfil } from '../usePerfil'
import '@/compartilhado/interface/seletor-variante.css'
import './maos-salvas.css'

const ROTULO_TIPO: Record<TipoMaoSalva, string> = {
  real: 'profile.savedHands.real',
  estudo: 'profile.savedHands.study',
}

/**
 * Marcador no cabeçalho do resultado da Calculadora de Mão (a única mudança na
 * calculadora, spec gamificacao.md Goal 7): abre a folha para salvar a mão no Perfil.
 */
export default function BotaoSalvarMao({
  mao,
  resultado,
  partidaReal,
}: {
  mao: Mao
  resultado: ResultadoMao
  /** Aberta por uma partida: a folha já vem em Partida real. */
  partidaReal: boolean
}) {
  const { t } = useI18n()
  const [aberta, setAberta] = useState(false)
  const [salva, setSalva] = useState(false)
  const [xp, setXp] = useState(0)
  const rotulo = t(salva ? 'profile.savedHands.saved' : 'profile.savedHands.save')
  return (
    <>
      <button
        type="button"
        className="modal-acao"
        aria-label={rotulo}
        title={rotulo}
        disabled={salva}
        onClick={() => setAberta(true)}
      >
        <i className={`${salva ? 'fas' : 'far'} fa-bookmark`} aria-hidden="true" />
      </button>
      <span className="sr-only" role="status">
        {salva && (xp > 0 ? t('profile.savedHands.savedXp', { xp }) : rotulo)}
      </span>
      {aberta && (
        <FolhaSalvarMao
          tipoInicial={partidaReal ? 'real' : 'estudo'}
          aoFechar={() => setAberta(false)}
          aoSalvar={(escolha) => {
            const salvaAgora = maoSalvaDoResultado(
              mao,
              resultado,
              escolha,
              new Date(),
              novoIdDeMao(),
            )
            salvarMaoNoPerfil(salvaAgora)
            setXp(ganharXp(eventosDaMaoSalva(salvaAgora)))
            setSalva(true)
            setAberta(false)
          }}
        />
      )}
    </>
  )
}

function FolhaSalvarMao({
  tipoInicial,
  aoFechar,
  aoSalvar,
}: {
  tipoInicial: TipoMaoSalva
  aoFechar: () => void
  aoSalvar: (escolha: { tipo: TipoMaoSalva; nota: string }) => void
}) {
  const { t } = useI18n()
  const perfil = usePerfil()
  const [tipo, setTipo] = useState(tipoInicial)
  const [nota, setNota] = useState('')
  const nome = useId()
  const idNota = useId()
  const salvas = perfil?.maosSalvas.length ?? 0
  return (
    <Modal
      titulo={t('profile.savedHands.sheetTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="maos-salvas-acoes">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primario" onClick={() => aoSalvar({ tipo, nota })}>
            {t('profile.savedHands.confirm')}
          </button>
        </div>
      }
    >
      <fieldset className="mao-salva-campo">
        <legend>{t('profile.savedHands.type')}</legend>
        <div
          className="seletor-variante"
          role="radiogroup"
          aria-label={t('profile.savedHands.type')}
        >
          {TIPOS_MAO_SALVA.map((opcao) => (
            <label key={opcao} className="seletor-variante__opcao">
              <input
                type="radio"
                name={nome}
                value={opcao}
                checked={tipo === opcao}
                onChange={() => setTipo(opcao)}
              />
              <span>{t(ROTULO_TIPO[opcao])}</span>
            </label>
          ))}
        </div>
        <p className="mao-salva-ajuda">{t('profile.savedHands.typeHelp')}</p>
      </fieldset>
      <div className="mao-salva-campo">
        <label htmlFor={idNota}>{t('profile.savedHands.note')}</label>
        <input
          id={idNota}
          type="text"
          value={nota}
          maxLength={TAMANHO_MAXIMO_NOTA}
          placeholder={t('profile.savedHands.notePlaceholder')}
          onChange={(evento) => setNota(evento.target.value)}
        />
      </div>
      {salvas >= AVISO_MAOS_SALVAS && (
        <p className="mao-salva-aviso" role="note">
          {t('profile.savedHands.almostFull', { count: salvas, max: LIMITE_MAOS_SALVAS })}
        </p>
      )}
    </Modal>
  )
}
