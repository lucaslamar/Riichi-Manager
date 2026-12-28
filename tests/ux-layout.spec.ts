import { expect, test, type Page } from '@playwright/test'
import { abrirApp, esperarTela, TELAS } from './apoio'

/** Layout por medida, sem captura: nada cortado, sobreposto ou escondido pela barra inferior. */
interface Janela {
  nome: string
  largura: number
  altura: number
  mouse?: boolean
  texto?: 'maximo'
}

const JANELAS: Janela[] = [
  { nome: 'celular 320', largura: 320, altura: 568 },
  { nome: 'dobrável fechado 344', largura: 344, altura: 740 },
  { nome: 'celular 360', largura: 360, altura: 740 },
  { nome: 'celular 390', largura: 390, altura: 844 },
  { nome: 'celular deitado', largura: 844, altura: 390 },
  { nome: 'dobrável aberto', largura: 673, altura: 841 },
  { nome: 'iPad em pé', largura: 820, altura: 1180 },
  { nome: 'monitor em pé', largura: 1080, altura: 1920, mouse: true },
  { nome: 'notebook', largura: 1366, altura: 768, mouse: true },
  { nome: 'celular 320 com texto Máximo', largura: 320, altura: 568, texto: 'maximo' },
  { nome: 'celular 390 com texto Máximo', largura: 390, altura: 844, texto: 'maximo' },
]

/** Telas de dentro: têm voltar. As outras abrem pela barra ou pelo menu. */
const COM_VOLTAR = [
  'Nova partida',
  'Registrar partida finalizada',
  'Jogador',
  'Jogadores',
  'Histórico',
  'Em andamento',
  'Rodada',
  'Mesas sorteadas',
  'Encontro do clube',
  'Torneio',
  'Sorteador de Ventos',
]

/** Números e rótulos que já encostaram no vizinho. */
const NUMEROS =
  '.resultado-han-fu strong, .controles-principais-han-fu strong, .lcd-digitos, .ptd-metricas dd'

const problemas = (page: Page) =>
  page.evaluate((numeros) => {
    const largura = document.documentElement.clientWidth
    const nome = (el: Element) =>
      `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} "${el.textContent?.trim().slice(0, 24)}"`
    const visivel = (el: Element) => {
      const { width, height } = el.getBoundingClientRect()
      return (
        width > 1 &&
        height > 1 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      )
    }
    const rolaDeLado = (el: Element) => {
      for (let pai = el.parentElement; pai && pai.tagName !== 'MAIN'; pai = pai.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(pai).overflowX)) return true
      }
      return false
    }
    const lista: string[] = []

    for (const el of document.querySelectorAll('main *')) {
      if (el.closest('.sr-only') || !visivel(el) || rolaDeLado(el)) continue
      const { right } = el.getBoundingClientRect()
      if (right > largura + 0.5)
        lista.push(`passa da borda em ${Math.round(right - largura)}px: ${nome(el)}`)
    }

    /** Só a altura das maiúsculas: a caixa da fonte invade as linhas vizinhas sem o texto encostar. */
    const caixaDoTexto = (el: Element) => {
      const trecho = document.createRange()
      trecho.selectNodeContents(el)
      const { left, right, top, bottom, width } = trecho.getBoundingClientRect()
      const meio = (top + bottom) / 2
      const metade = parseFloat(getComputedStyle(el).fontSize) * 0.36
      const umaLinha = bottom - top < metade * 5
      return {
        left,
        right,
        width,
        top: umaLinha ? meio - metade : top,
        bottom: umaLinha ? meio + metade : bottom,
      }
    }
    for (const el of document.querySelectorAll(numeros)) {
      if (!visivel(el)) continue
      const a = caixaDoTexto(el)
      const grupo = el.closest(
        '.ptd-metricas, .lcd-visor, .controles-principais-han-fu, .resultado-han-fu',
      )
      for (const outro of grupo?.querySelectorAll('dd, dt, button, strong, label, span') ?? []) {
        if (
          outro === el ||
          outro.contains(el) ||
          el.contains(outro) ||
          !visivel(outro) ||
          outro.closest('.sr-only')
        )
          continue
        const b = caixaDoTexto(outro)
        if (!b.width) continue
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        if (x > 1 && y > 1) lista.push(`${nome(el)} encosta em ${nome(outro)}`)
      }
    }

    const barra = [...document.querySelectorAll('.barra-navegacao-inferior')]
      .find(visivel)
      ?.getBoundingClientRect()
    if (barra && barra.width > barra.height) {
      for (const el of document.querySelectorAll(
        'main .btn-primario, main .btn-calcular-mao, .teclado-pedras .btn-pedra',
      )) {
        if (!visivel(el)) continue
        el.scrollIntoView({ block: 'center' })
        const { bottom } = el.getBoundingClientRect()
        if (bottom > barra.top + 0.5) lista.push(`atrás da barra inferior: ${nome(el)}`)
      }
      scrollTo(0, 0)
    }
    return [...new Set(lista)].slice(0, 8)
  }, NUMEROS)

for (const { nome, largura, altura, mouse, texto } of JANELAS) {
  for (const modo of ['riichi', 'mcr'] as const) {
    test.describe(`${nome} · ${modo}`, () => {
      test.use({ viewport: { width: largura, height: altura }, isMobile: !mouse, hasTouch: !mouse })

      test('nada cortado, sobreposto ou sem saída', async ({ page }) => {
        test.setTimeout(90_000)
        await abrirApp(page, {
          modo,
          chaves: texto ? { 'riichi-manager-tamanho-texto': texto } : {},
        })
        for (const [tela, abrir] of Object.entries(TELAS[modo])) {
          await abrir(page)
          await esperarTela(page)
          expect.soft(await problemas(page), tela).toEqual([])
          await expect
            .soft(page.locator('.titulo-tela:visible').first(), `título: ${tela}`)
            .toBeInViewport()
          if (COM_VOLTAR.includes(tela)) {
            await expect
              .soft(page.locator('.botao-voltar-tela:visible').first(), `voltar: ${tela}`)
              .toBeInViewport()
          }
        }
      })
    })
  }
}
