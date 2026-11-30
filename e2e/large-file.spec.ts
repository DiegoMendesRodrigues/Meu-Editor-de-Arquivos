// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivos grandes: edição por janelas (acima de 50 MB) e edição leve (de 10 a 50 MB).
 * Com MEA_E2E_HUGE=1, também abre, edita e grava logs gerados de 500 MB e de 2 GB (demora alguns minutos).
 */
import { createWriteStream, statSync, openSync, readSync, closeSync } from 'node:fs'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

const line = (i: number): string => `2026-11-30T10:00:00.000Z INFO [worker-${i % 16}] linha ${i} processada laranja`

/** Gera um log com `count` linhas (CRLF ou LF), em blocos, sem montar o texto inteiro na memória. */
async function writeLog(path: string, count: number, eol = '\n', marker?: { at: number; text: string }): Promise<void> {
  const out = createWriteStream(path)
  const CHUNK = 20_000
  for (let start = 0; start < count; start += CHUNK) {
    const parts: string[] = []
    for (let i = start; i < Math.min(count, start + CHUNK); i++) parts.push(marker && marker.at === i ? marker.text : line(i))
    if (!out.write(parts.join(eol) + eol)) await new Promise((ok) => out.once('drain', ok))
  }
  await new Promise<void>((ok, fail) => out.end((err?: Error | null) => (err ? fail(err) : ok())))
}

async function openLarge(app: ElectronApplication, page: Page, path: string): Promise<void> {
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.getByTestId('large-editor')).toBeVisible()
  await expect(page.getByTestId('status-large')).toBeVisible()
}

const editorText = (page: Page) => page.locator('[data-testid=large-editor] .view-lines')

/** Espera a indexação terminar (a barra de status passa a mostrar o total de linhas). */
async function waitIndexed(page: Page, lines: number, timeout = 60_000): Promise<void> {
  await expect(page.getByTestId('status-large')).toContainText(`${lines} linhas`, { timeout })
}

/** Lê um trecho do arquivo no disco. */
function readAt(path: string, pos: number, length: number): string {
  const fd = openSync(path, 'r')
  try {
    const buf = Buffer.alloc(length)
    const n = readSync(fd, buf, 0, length, pos)
    return buf.subarray(0, n).toString('utf8')
  } finally {
    closeSync(fd)
  }
}

test('arquivo de mais de 50 MB abre por janelas, localiza, substitui tudo e grava', async ({ app, page, workspace }) => {
  test.setTimeout(180_000)
  const path = workspace.file('grande.log')
  const count = 900_000
  await writeLog(path, count, '\r\n', { at: 600_000, text: 'AGULHA no meio do palheiro' })
  expect(statSync(path).size).toBeGreaterThan(50 * 1024 * 1024)

  await openLarge(app, page, path)
  await expect(editorText(page)).toContainText('linha 0 processada')
  await waitIndexed(page, count + 1)

  // Ctrl+End vai para a última linha (outra janela); a numeração é a do arquivo.
  await page.locator('[data-testid=large-editor] .view-lines').click()
  await page.keyboard.press('Control+End')
  await expect(editorText(page)).toContainText(`linha ${count - 1} processada`)
  await expect(page.locator('[data-testid=large-editor] .line-numbers').last()).toHaveText(String(count + 1))
  await page.keyboard.type('FIM EDITADO')

  // Localizar no arquivo inteiro (para trás, dando a volta).
  await page.keyboard.press('Control+F')
  await expect(page.getByTestId('large-find')).toBeVisible()
  await page.getByRole('textbox', { name: 'Localizar no arquivo inteiro' }).fill('AGULHA')
  await page.keyboard.press('Enter')
  await expect(editorText(page)).toContainText('AGULHA no meio do palheiro')
  await expect(page.locator('footer')).toContainText('Ln 600001')

  // Substituir tudo.
  await page.getByRole('textbox', { name: 'Localizar no arquivo inteiro' }).fill('laranja')
  await page.getByRole('button', { name: 'Substituir por' }).click()
  await page.getByRole('textbox', { name: 'Substituir por' }).fill('limão')
  await page.getByRole('button', { name: 'Substituir tudo' }).click()
  await expect(page.getByTestId('large-find-message')).toContainText(`${count - 1} ocorrências substituídas`, { timeout: 60_000 })
  await expect(editorText(page)).toContainText('processada limão')

  // Ir para linha.
  await page.keyboard.press('Escape')
  await page.locator('[data-testid=large-editor] .view-lines').click()
  await page.keyboard.press('Control+G')
  await page.getByTestId('large-goto').getByRole('textbox').fill('123456')
  await page.keyboard.press('Enter')
  await expect(editorText(page)).toContainText('linha 123455 processada limão')
  await expect(page.locator('footer')).toContainText('Ln 123456')

  // Salvar grava o arquivo inteiro com as alterações (temporário + renomear).
  await page.keyboard.press('Control+S')
  await expect(page.getByRole('tab', { name: /grande\.log/ })).not.toContainText('●', { timeout: 60_000 })
  await expect.poll(() => readAt(path, 0, 200)).toContain('linha 0 processada limão\r\n')
  const size = statSync(path).size
  // O arquivo terminava em quebra: Ctrl+End foi para a última linha (vazia), onde o texto foi digitado.
  expect(readAt(path, size - 60, 60)).toContain('linha 899999 processada limão\r\nFIM EDITADO')
})

test('documento entre 10 e 50 MB abre em edição leve', async ({ app, page, workspace }) => {
  const path = workspace.file('medio.log')
  await writeLog(path, 250_000)
  expect(statSync(path).size).toBeGreaterThan(10 * 1024 * 1024)
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.locator('.view-lines')).toContainText('processada laranja')
  await expect(page.getByTestId('status-light')).toHaveText('Edição leve')
  // Mesmo com o minimapa ligado em Exibir, ele não aparece na edição leve.
  await page.getByRole('button', { name: 'Exibir', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Minimapa/ }).click()
  await page.waitForTimeout(300)
  const width = await page.locator('.monaco-editor .minimap').first().evaluate((el) => el.getBoundingClientRect().width).catch(() => 0)
  expect(width).toBe(0)
  await page.locator('.view-lines').click()
  await page.keyboard.type('X')
  await expect(page.getByRole('tab', { name: /medio\.log/ })).toContainText('●')
})

test('arquivos de 500 MB e 2 GB abrem sem travar, editam e gravam', async ({ app, page, workspace }) => {
  test.skip(!process.env.MEA_E2E_HUGE, 'defina MEA_E2E_HUGE=1 para gerar e abrir os arquivos enormes')
  test.setTimeout(30 * 60_000)
  for (const [name, count] of [['500mb.log', 7_000_000], ['2gb.log', 28_500_000]] as const) {
    const path = workspace.file(name)
    await writeLog(path, count, '\n', { at: count - 10, text: 'AGULHA perto do fim' })
    const bytes = statSync(path).size
    const started = Date.now()
    await openLarge(app, page, path)
    await expect(editorText(page)).toContainText('linha 0 processada')
    const firstWindowMs = Date.now() - started
    // A interface responde enquanto indexa: o menu abre e fecha.
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await waitIndexed(page, count + 1, 10 * 60_000)
    const indexedMs = Date.now() - started
    await page.locator('[data-testid=large-editor] .view-lines').click()
    await page.keyboard.press('Control+F')
    await page.getByRole('textbox', { name: 'Localizar no arquivo inteiro' }).fill('AGULHA')
    await page.keyboard.press('Enter')
    await expect(editorText(page)).toContainText('AGULHA perto do fim', { timeout: 5 * 60_000 })
    await page.keyboard.press('Escape')
    await page.locator('[data-testid=large-editor] .view-lines').click()
    await page.keyboard.press('Home')
    await page.keyboard.type('EDITADO ')
    const saveStart = Date.now()
    await page.keyboard.press('Control+S')
    await expect(page.getByRole('tab', { name: new RegExp(name.replace('.', '\\.')) })).not.toContainText('●', { timeout: 10 * 60_000 })
    const saveMs = Date.now() - saveStart
    expect(statSync(path).size).toBe(bytes + 'EDITADO '.length)
    console.log(`${name}: ${(bytes / 1024 ** 2).toFixed(0)} MB, primeira janela ${firstWindowMs} ms, indexado em ${indexedMs} ms, salvo em ${saveMs} ms`)
    expect(firstWindowMs).toBeLessThan(15_000)
    await page.keyboard.press('Control+W')
  }
})
