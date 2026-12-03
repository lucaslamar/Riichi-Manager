import { expect, test, type Page } from '@playwright/test'
import { IPAD_VIEWPORTS, SPLIT_VIEW_LARGURAS } from './viewports'

/**
 * Screenshots de cada tela e folha nos iPads, em pé e deitado.
 * Referências travadas (iPad mini e Pro 13): `npx playwright test --update-snapshots`
 * só antes de mudar o layout. Depois, qualquer diferença nelas é regressão.
 */

const TELAS = [
  'Calculadora de Mão',
  'Calculadora de Han e Fu',
  'Centerpiece',
  'Nova partida',
  'Registrar partida finalizada',
] as const

async function abrir(page: Page, nome: string) {
  await page.evaluate((alvo) => {
    const botao = [...document.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').trim() === alvo || b.textContent?.trim() === alvo,
    )
    botao?.click()
  }, nome)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(800)
}

async function preparar(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('riichi-manager-dica-tela-cheia', '1')
    // Nome já perguntado: a pergunta do primeiro acesso ao Perfil não cobre a tela.
    localStorage.setItem(
      'riichi-perfil-v1',
      JSON.stringify({ versao: 1, nome: '', nomePerguntado: true, criadoEm: '2026-01-01T00:00:00.000Z', xp: 0, eventosXp: [], conquistas: [], maosSalvas: [] }),
    )
  })
  await page.goto('/Riichi-Manager/')
  await page.waitForSelector('.item-tab-inferior, .item-menu-global', { state: 'attached' })
  await page.waitForTimeout(1500)
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' })
}

const orientacoes = IPAD_VIEWPORTS.flatMap((v) => [
  { ...v, nome: `${v.name}-retrato`, width: v.width, height: v.height },
  { ...v, nome: `${v.name}-paisagem`, width: v.height, height: v.width },
])

for (const v of orientacoes) {
  test.describe(v.nome, () => {
    test.use({ viewport: { width: v.width, height: v.height } })

    for (const tela of TELAS) {
      test(tela, async ({ page }) => {
        await preparar(page)
        await abrir(page, tela)
        await expect(page).toHaveScreenshot(`${v.nome}-${tela}.png`, { maxDiffPixels: 0 })
      })
    }

    test('Configurações', async ({ page }) => {
      await preparar(page)
      await abrir(page, 'Calculadora de Han e Fu')
      const engrenagem = page.locator('.botao-configuracoes-tela')
      // Com a barra lateral, as Configurações são uma página, não uma folha.
      if (await engrenagem.isVisible()) await engrenagem.click()
      else await abrir(page, 'Configurações')
      await page.waitForTimeout(700)
      await expect(page).toHaveScreenshot(`${v.nome}-folha-configuracoes.png`, { maxDiffPixels: 0 })
    })

    test('Folha da mesa', async ({ page }) => {
      await preparar(page)
      await abrir(page, 'Centerpiece')
      await page.locator('.mesa-feltro').click()
      await page.waitForTimeout(700)
      await expect(page).toHaveScreenshot(`${v.nome}-folha-mesa.png`, { maxDiffPixels: 0 })
    })
  })
}

for (const largura of SPLIT_VIEW_LARGURAS) {
  test(`split view ${largura}px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 1030 })
    await preparar(page)
    for (const tela of TELAS) {
      await abrir(page, tela)
      const passou = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(passou, `${tela} rola na horizontal em ${largura}px`).toBe(false)
    }
  })
}
