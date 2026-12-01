// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → "Associar com as seguintes extensões...": abre a janela, marca extensões e aplica. O Main roda
 * no modo de teste (MEA_TEST_FILE_ASSOC_DIR): grava o .reg (Windows) ou o .desktop (Linux) numa pasta temporária,
 * sem tocar no registro nem na pasta pessoal.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from './fixtures'

const dir = mkdtempSync(join(tmpdir(), 'editor-e2e-assoc-'))
test.use({ appEnv: { MEA_TEST_FILE_ASSOC_DIR: dir } })
test.afterAll(() => rmSync(dir, { recursive: true, force: true }))

async function openWindow(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Preferências', exact: true }).click()
  const items = (await page.getByRole('menu').first().getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
  // Logo depois de "Configurações de estilos...".
  const styles = items.findIndex((t) => t.startsWith('Configurações de estilos'))
  expect(items[styles + 1]).toMatch(/^Associar com as seguintes extensões/)
  await page.getByRole('menuitem', { name: /^Associar com as seguintes extensões/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Associar com as seguintes extensões de arquivos' })
  await expect(dialog).toBeVisible()
  return dialog
}

test('marca extensões, aplica no sistema (modo de teste) e reabre com o estado atual', async ({ page }) => {
  const dialog = await openWindow(page)
  await expect(dialog.getByText(/^Associar o Meu Editor de Arquivos com as seguintes extensões de arquivos/)).toBeVisible()
  for (const group of ['Dados e configurações', 'Marcadores e textos', 'Programação', 'Scripts', 'Web']) {
    await expect(dialog.getByRole('group', { name: group })).toBeVisible()
  }
  const md = dialog.getByRole('checkbox', { name: '.md', exact: true })
  const json = dialog.getByRole('checkbox', { name: '.json', exact: true })
  await expect(md).not.toBeChecked()
  await md.check()
  await json.check()
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Aplicar' }).click()
  await expect(dialog).toBeHidden()

  expect(JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8'))).toEqual(['md', 'json'])
  if (process.platform === 'win32') {
    const reg = readFileSync(join(dir, 'associations.reg')).toString('utf16le')
    expect(reg).toContain('Software\\Classes\\.md\\OpenWithProgids]')
    expect(reg).toContain('"MeuEditorDeArquivos.File"=hex(0):')
  } else if (process.platform === 'linux') {
    expect(existsSync(join(dir, '.local', 'share', 'applications', 'meu-editor-de-arquivos-associacoes.desktop'))).toBe(true)
  }

  // Reabre: as marcadas continuam marcadas; desmarcar e cancelar não muda nada.
  const again = await openWindow(page)
  await expect(again.getByRole('checkbox', { name: '.md', exact: true })).toBeChecked()
  await again.getByRole('checkbox', { name: '.json', exact: true }).uncheck()
  await again.getByRole('button', { name: 'Cancelar' }).click()
  await expect(again).toBeHidden()
  expect(JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8'))).toEqual(['md', 'json'])
})
