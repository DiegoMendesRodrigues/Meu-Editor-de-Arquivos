// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdirSync, writeFileSync } from 'node:fs'
import type { ElectronApplication, Frame, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

const PAGE = `<!doctype html>
<html><head><link rel="stylesheet" href="css/estilo.css"><link rel="stylesheet" href="../fora/fora.css">
<link rel="stylesheet" href="https://exemplo.invalid/remoto.css"></head>
<body><h1 id="titulo">Olá preview</h1><img id="local" src="img/ponto.svg"><p id="js">sem script</p>
<script>document.getElementById('js').textContent = 'script rodou: ' + (typeof window.api) + '/' + (function(){ try { return String(!!window.parent.document) } catch (e) { return 'isolado' } })()</script>
</body></html>`

async function openHtml(app: ElectronApplication, page: Page, path: string): Promise<void> {
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.getByRole('tab', { name: /index\.html/ })).toBeVisible()
}

async function viewMenu(page: Page, item: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: 'Exibir', exact: true }).click()
  await page.locator('[role=menu]').first().getByRole('menuitem', { name: item }).click()
}

/** Quadro do preview (o único iframe do app). */
async function previewFrame(page: Page): Promise<Frame> {
  // O iframe é recriado ao trocar de modo: espera até ter um quadro anexado.
  for (let i = 0; i < 50; i++) {
    const handle = await page.locator('[data-testid=html-preview] iframe').elementHandle().catch(() => null)
    const frame = handle ? await handle.contentFrame().catch(() => null) : null
    if (frame && !frame.isDetached()) return frame
    await page.waitForTimeout(100)
  }
  throw new Error('quadro do preview não encontrado')
}

test.describe('Exibir HTML', () => {
  test('renderiza isolado, resolve recursos locais e bloqueia o que está fora', async ({ app, page, workspace }) => {
    mkdirSync(workspace.file('site/css'), { recursive: true })
    mkdirSync(workspace.file('site/img'), { recursive: true })
    mkdirSync(workspace.file('fora'), { recursive: true })
    writeFileSync(workspace.file('site/css/estilo.css'), 'h1 { color: rgb(200, 0, 0); }')
    writeFileSync(workspace.file('fora/fora.css'), 'body { background: rgb(0, 0, 255); }')
    writeFileSync(workspace.file('site/img/ponto.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>')
    writeFileSync(workspace.file('site/index.html'), PAGE)

    // Documento Markdown: o item fica desabilitado.
    await page.getByRole('button', { name: 'Exibir', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Exibir HTML/ })).toBeDisabled()
    await page.keyboard.press('Escape')

    await openHtml(app, page, workspace.file('site/index.html'))
    await viewMenu(page, /^Exibir HTML/)
    await expect(page.getByTestId('html-preview')).toBeVisible()
    // Modo dividido por padrão: o código continua ao lado.
    await expect(page.locator('.monaco-editor')).toBeVisible()

    const frame = await previewFrame(page)
    await expect(frame.locator('#titulo')).toHaveText('Olá preview')
    // CSS local aplicado; o arquivo fora da pasta do documento não é servido (arquivo solto: raiz = pasta dele).
    await expect.poll(() => frame.locator('#titulo').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(200, 0, 0)')
    expect(await frame.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgb(0, 0, 255)')
    await expect.poll(() => frame.locator('#local').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(10)
    // Modo seguro: o script não roda; recursos remotos detectados e bloqueados.
    await expect(frame.locator('#js')).toHaveText('sem script')
    await expect(page.getByText('Recursos remotos bloqueados', { exact: false })).toBeVisible()
    // ../fora/fora.css sai da raiz e vira um caminho dentro dela que não existe.
    await expect(page.getByTestId('html-preview-issues')).toContainText('Recursos locais não encontrados: 1')

    // Edição com atualização automática.
    await page.locator('.monaco-editor .view-lines').first().click()
    await page.keyboard.press('Control+Home')
    await page.keyboard.type('<!-- novo -->')
    await page.keyboard.press('Control+End')
    await page.keyboard.type('<p id="extra">extra</p>')
    await expect.poll(async () => (await previewFrame(page)).locator('#extra').count()).toBe(1)

    // Sem atualização automática: fica desatualizada até atualizar à mão.
    await page.getByTestId('html-preview').getByLabel('Atualização automática').uncheck()
    await page.locator('.monaco-editor .view-lines').first().click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('<p id="manual">manual</p>')
    await expect(page.getByTestId('html-preview').getByText('Visualização desatualizada')).toBeVisible()
    expect(await (await previewFrame(page)).locator('#manual').count()).toBe(0)
    await viewMenu(page, /^Atualizar visualização/)
    await expect.poll(async () => (await previewFrame(page)).locator('#manual').count()).toBe(1)
    await page.getByTestId('html-preview').getByLabel('Atualização automática').check()

    // Modo interativo: o script roda, mas sem window.api nem acesso ao documento do app.
    await viewMenu(page, /^Modo interativo/)
    await expect(page.getByRole('alert').filter({ hasText: 'Modo interativo' })).toBeVisible()
    await expect.poll(async () => (await previewFrame(page)).locator('#js').textContent()).toBe('script rodou: undefined/isolado')
    await page.getByRole('button', { name: 'Voltar ao modo seguro' }).click()
    await expect.poll(async () => (await previewFrame(page)).locator('#js').textContent()).toBe('sem script')

    // Só visualização e de volta.
    await viewMenu(page, /^Modo dividido/)
    await expect(page.locator('.monaco-editor')).toHaveCount(0)
    await viewMenu(page, /^Modo dividido/)
    await expect(page.locator('.monaco-editor')).toBeVisible()

    // Fechar a visualização: o iframe some.
    await page.keyboard.press('Control+Shift+V')
    await expect(page.getByTestId('html-preview')).toHaveCount(0)
  })

  test('pasta aberta vira a raiz; faixa de opções tem a aba HTML; documento sem salvar avisa', async ({ app, page, workspace }) => {
    mkdirSync(workspace.file('site'), { recursive: true })
    mkdirSync(workspace.file('fora'), { recursive: true })
    writeFileSync(workspace.file('fora/fora.css'), 'body { background: rgb(0, 0, 255); }')
    writeFileSync(workspace.file('site/index.html'), '<link rel="stylesheet" href="../fora/fora.css"><p>ok</p>')
    await stubOpenDialog(app, [workspace.dir])
    await page.keyboard.press('Control+Shift+K')
    await openHtml(app, page, workspace.file('site/index.html'))

    await page.getByTestId('ribbon').getByRole('radio', { name: 'HTML', exact: true }).click()
    await page.getByTestId('ribbon-panel').getByRole('button', { name: /Exibir HTML/ }).first().click()
    const frame = await previewFrame(page)
    await expect.poll(() => frame.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 255)')

    // Novo documento ainda sem caminho, com a linguagem HTML: aviso de recursos relativos.
    await page.keyboard.press('Control+N')
    await page.locator('.monaco-editor .view-lines').first().click()
    await page.keyboard.type('<b id="novo">novo</b>')
    await page.getByRole('button', { name: 'Linguagem', exact: true }).click()
    await page.locator('[role=menu]').first().getByRole('menuitem', { name: 'HTML', exact: true }).click()
    await page.keyboard.press('Control+Shift+V')
    await expect(page.getByTestId('html-preview').getByText('Documento ainda não salvo', { exact: false })).toBeVisible()
    await expect((await previewFrame(page)).locator('#novo')).toHaveText('novo')
  })
})
