// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron, expect, test } from '@playwright/test'

test('Renomear pela aba um arquivo restaurado da sessão (fora de pasta aberta)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'editor-e2e-rename-'))
  const userData = mkdtempSync(join(tmpdir(), 'editor-e2e-data-'))
  const demo = join(dir, 'Demo.txt')
  writeFileSync(demo, 'conteúdo de demonstração\n')
  // Sessão anterior com o arquivo aberto: ele volta sem passar pelo diálogo de abrir.
  writeFileSync(
    join(userData, 'session.json'),
    JSON.stringify({
      version: 1,
      folder: null,
      activeIndex: 0,
      documents: [{ path: demo, name: 'Demo.txt', mode: 'edit', encoding: 'UTF-8', eol: 'LF' }],
      view: { sidebarVisible: true, bottomPanelVisible: false, wordWrap: false, showInvisibles: false }
    })
  )
  const app = await electron.launch({ args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, '--lang=pt-BR'], colorScheme: 'light' })
  try {
    const page = await app.firstWindow()
    await expect(page.getByRole('tab', { name: 'Demo.txt' })).toBeVisible()
    await expect(page.locator('.view-lines')).toContainText('conteúdo de demonstração')

    await page.getByRole('tab', { name: 'Demo.txt' }).click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Renomear', exact: true }).click()
    const field = page.getByRole('dialog').getByRole('textbox')
    await field.fill('Demo_Renomeado.txt')
    await field.press('Enter')

    await expect(page.getByRole('tab', { name: 'Demo_Renomeado.txt' })).toBeVisible()
    expect(existsSync(demo)).toBe(false)
    expect(readFileSync(join(dir, 'Demo_Renomeado.txt'), 'utf8')).toContain('demonstração')

    // O novo caminho continua gravável (Salvar depois do Renomear).
    await page.locator('.view-lines').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('mais')
    await page.keyboard.press('Control+S')
    await expect.poll(() => readFileSync(join(dir, 'Demo_Renomeado.txt'), 'utf8')).toContain('mais')
  } finally {
    await app.close()
    rmSync(userData, { recursive: true, force: true })
    rmSync(dir, { recursive: true, force: true })
  }
})
