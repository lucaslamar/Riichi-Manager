import { useEffect, useState } from 'react'
import { gerarQr } from '@/compartilhado/adaptadores/qr'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import './cartao-riichi-book.css'

/** Onde a edição brasileira está publicada (PDF gratuito). */
const LINK_EDICAO_BR = 'https://github.com/pvlira/Riichi-Book-PTBR'
const LINK_ORIGINAL = 'https://github.com/dainachiba/RiichiBooks'
const LINK_LICENCA = 'https://creativecommons.org/licenses/by-nc/3.0/'

/** Créditos como estão na página de rosto da 1ª edição brasileira. */
const TRADUCAO = ['Henrique Antero', 'Joseph Hansen', 'Flying Dragon']
const DIAGRAMACAO = [
  'João Gabriel Gonçalves Fernandes',
  'João Victor de Sousa dos Santos',
  'Juno Santos Andrade',
  'Pedro Velho Lira',
]

/**
 * Indicação do Riichi Book I, de Daina Chiba, na 1ª edição brasileira: capa,
 * link e QR para o GitHub da edição e os créditos pedidos pela licença
 * (CC BY-NC 3.0). Aparece no Guia de bolso e na parte de Estratégia do guia.
 */
export default function CartaoRiichiBook() {
  const { t } = useI18n()
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    let vivo = true
    void gerarQr(LINK_EDICAO_BR, 360).then((imagem) => vivo && setQr(imagem))
    return () => {
      vivo = false
    }
  }, [])

  return (
    <div className="cartao-riichi-book">
      <div className="cartao-riichi-book__topo">
        <img
          className="cartao-riichi-book__capa"
          src={`${import.meta.env.BASE_URL}livros/riichi-book-1-capa.jpg`}
          alt={t('riichiBook.coverAlt')}
          width={288}
          height={512}
          loading="lazy"
        />
        <div className="cartao-riichi-book__texto">
          <p>{t('riichiBook.text')}</p>
          <a
            className="btn-primario cartao-riichi-book__abrir"
            href={LINK_EDICAO_BR}
            target="_blank"
            rel="noreferrer"
          >
            <i className="fab fa-github" aria-hidden="true" /> {t('riichiBook.open')}
          </a>
          {qr && (
            <figure className="cartao-riichi-book__qr">
              <img src={qr} alt={t('riichiBook.qrAlt')} width={120} height={120} />
              <figcaption>{t('riichiBook.qrCaption')}</figcaption>
            </figure>
          )}
        </div>
      </div>
      <div className="cartao-riichi-book__creditos">
        <p>
          © 2016–2026 Daina Chiba ·{' '}
          <a href={LINK_LICENCA} target="_blank" rel="noreferrer">
            CC BY-NC 3.0
          </a>{' '}
          ·{' '}
          <a href={LINK_ORIGINAL} target="_blank" rel="noreferrer">
            {t('riichiBook.original')}
          </a>
        </p>
        <p>{t('riichiBook.translation', { names: TRADUCAO.join(', ') })}</p>
        <p>{t('riichiBook.layout', { names: DIAGRAMACAO.join(', ') })}</p>
        <p>{t('riichiBook.coverCredit')}</p>
      </div>
    </div>
  )
}
