import { useId, useState } from 'react'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'
import { CHAVE_PATAMAR } from '@/dominios/centerpiece/logica/resumoPartida'
import {
  LIMITE_MAOS_SALVAS,
  maosDaMaisNova,
  pedrasDaNotacao,
  type MaoSalva,
} from '../../logica/maosSalvas'
import { apagarMaoDoPerfil } from '../../persistencia/maosSalvasLocal'
import { usePerfil } from '../usePerfil'
import './maos-salvas.css'

/** Quantas aparecem antes do "Ver todas". */
const MAOS_VISIVEIS = 5

/** Mãos salvas no Perfil, da mais nova para a mais antiga, com o botão de apagar. */
export default function CartaoMaosSalvas() {
  const { t } = useI18n()
  const perfil = usePerfil()
  const idTitulo = useId()
  const [todas, setTodas] = useState(false)
  const [apagando, setApagando] = useState<MaoSalva | null>(null)
  const maos = maosDaMaisNova(perfil?.maosSalvas ?? [])
  const visiveis = todas ? maos : maos.slice(0, MAOS_VISIVEIS)
  return (
    <section className="perfil-cartao maos-salvas" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>
        <i className="fas fa-bookmark" aria-hidden="true" /> {t('profile.savedHands.title')}
        <span>
          {t('profile.savedHands.count', { count: maos.length, max: LIMITE_MAOS_SALVAS })}
        </span>
      </h2>
      {maos.length === 0 ? (
        <p className="mao-salva-ajuda">{t('profile.savedHands.empty')}</p>
      ) : (
        <ul>
          {visiveis.map((mao) => (
            <ItemMaoSalva key={mao.id} mao={mao} aoApagar={() => setApagando(mao)} />
          ))}
        </ul>
      )}
      {maos.length > MAOS_VISIVEIS && (
        <button
          type="button"
          className="btn-contorno maos-salvas-mais"
          onClick={() => setTodas(!todas)}
        >
          {todas
            ? t('profile.savedHands.seeLess')
            : t('profile.savedHands.seeAll', { count: maos.length })}
        </button>
      )}
      {apagando && (
        <Modal
          titulo={t('profile.savedHands.deleteTitle')}
          aoFechar={() => setApagando(null)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
          rodape={
            <div className="maos-salvas-acoes">
              <button type="button" className="btn-contorno" onClick={() => setApagando(null)}>
                {t('actions.cancel')}
              </button>
              <button
                type="button"
                className="btn-primario maos-salvas-perigo"
                onClick={() => {
                  apagarMaoDoPerfil(apagando.id)
                  setApagando(null)
                }}
              >
                {t('profile.savedHands.deleteConfirm')}
              </button>
            </div>
          }
        >
          <p>{t('profile.savedHands.deleteText')}</p>
        </Modal>
      )}
    </section>
  )
}

function ItemMaoSalva({ mao, aoApagar }: { mao: MaoSalva; aoApagar: () => void }) {
  const { t, numero, idioma } = useI18n()
  const valor = [
    mao.limite && t(CHAVE_PATAMAR[mao.limite]),
    mao.han > 0 && t('calculator.hanFuSummary', { han: mao.han, fu: mao.fu }),
  ]
    .filter(Boolean)
    .join(' · ')
  const detalhes = [
    t(mao.vitoria === 'tsumo' ? 'calculator.tsumo' : 'calculator.ron'),
    mao.riichi && 'Riichi',
    t(mao.tipo === 'real' ? 'profile.savedHands.real' : 'profile.savedHands.study'),
    new Date(mao.data).toLocaleDateString(idioma),
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <li className="mao-salva">
      <div className="mao-salva-pedras">
        {pedrasDaNotacao(mao.pedras).map((pedra, indice) => (
          <PedraSvg key={`${pedra}-${indice}`} pedra={pedra} />
        ))}
        <span className="mao-salva-batida">
          <PedraSvg pedra={mao.pedraVencedora} />
        </span>
        {mao.melds.map((meld, indice) => (
          <span key={`${meld.pedras}-${indice}`} className="mao-salva-meld">
            {pedrasDaNotacao(meld.pedras).map((pedra, posicao) => (
              <PedraSvg
                key={`${pedra}-${posicao}`}
                pedra={pedra}
                virada={meld.tipo === 'ankan' && (posicao === 0 || posicao === 3)}
              />
            ))}
          </span>
        ))}
      </div>
      <div className="mao-salva-linha">
        <strong>
          {valor}
          {valor && ' · '}
          {t('profile.savedHands.points', { points: numero(mao.pontos) })}
        </strong>
        <button
          type="button"
          className="mao-salva-apagar"
          aria-label={t('profile.savedHands.delete')}
          title={t('profile.savedHands.delete')}
          onClick={aoApagar}
        >
          <i className="fas fa-trash" aria-hidden="true" />
        </button>
      </div>
      <p className="mao-salva-detalhes">{detalhes}</p>
      {mao.yaku.length > 0 && (
        <p className="mao-salva-detalhes">
          {mao.yaku.map((yaku) => nomeYakuExibido(yaku.nome, idioma)).join(' · ')}
        </p>
      )}
      {mao.nota && <p className="mao-salva-nota">{mao.nota}</p>}
    </li>
  )
}
