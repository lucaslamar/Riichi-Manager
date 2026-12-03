/**
 * @fileoverview Ponto de entrada da aplicação.
 *
 * O React precisa de um elemento HTML raiz para "montar" (renderizar) a árvore
 * de componentes. Aqui selecionamos a `<div id="app">` do index.html e
 * passamos o componente raiz `<App />` para dentro dela.
 *
 * `StrictMode` ativa avisos extras durante o desenvolvimento — não afeta produção.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './compartilhado/interface/estilos/index.css'
import App from './app/App'
import { iniciarInstalacao } from './compartilhado/adaptadores/instalacao'
import { I18nProvider } from './compartilhado/i18n/I18nProvider'
import { ModoJogoProvider } from './compartilhado/modo-jogo/ModoJogoProvider'
import { PreferenciasProvider } from './compartilhado/preferencias/PreferenciasProvider'
import { iniciarPerfil } from './dominios/perfil/persistencia/xpLocal'
import { iniciarArmazenamento } from './services/storage/iniciarArmazenamento'

// O service worker só existe no build; no dev ele ia guardar arquivos velhos.
iniciarInstalacao(import.meta.env.PROD ? `${import.meta.env.BASE_URL}sw.js` : '')

// Seleciona o elemento raiz. O `!` diz ao TypeScript que temos certeza que ele existe.
const elementoRaiz = document.getElementById('app')!

// Os dados vêm do banco local (IndexedDB): abre antes da primeira tela, para
// todas as telas já lerem tudo pronto. Se falhar, segue no localStorage.
// O perfil (e o XP do progresso que já existia) também fica pronto antes.
void iniciarArmazenamento().finally(() => {
  iniciarPerfil()
  createRoot(elementoRaiz).render(
    <StrictMode>
      <PreferenciasProvider>
        <ModoJogoProvider>
          <I18nProvider>
            <App />
          </I18nProvider>
        </ModoJogoProvider>
      </PreferenciasProvider>
    </StrictMode>,
  )
})
