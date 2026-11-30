// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { readFileSync, writeFileSync } from 'node:fs'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

async function open(app: ElectronApplication, page: Page, path: string, name: string): Promise<void> {
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.getByRole('tab', { selected: true })).toContainText(name)
}

async function encodingMenu(page: Page, item: string): Promise<void> {
  await page.getByRole('button', { name: 'Codificação', exact: true }).click()
  await page.getByRole('menuitem', { name: item, exact: true }).click()
}

async function save(page: Page): Promise<void> {
  await page.locator('.monaco-editor').first().click()
  await page.keyboard.press('Control+S')
  await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
}

test.describe('menu Codificação: ANSI e UCS-2', () => {
  test('o menu tem "Codificar em" e, depois do separador, "Converter para"', async ({ page }) => {
    await page.getByRole('button', { name: 'Codificação', exact: true }).click()
    const items = page.getByRole('menu').getByRole('menuitem')
    const names = (await items.allInnerTexts()).map((s) => s.split('\n')[0]!.trim())
    expect(names.slice(0, 10)).toEqual([
      'UTF-8',
      'UTF-8 com BOM',
      'ANSI',
      'UCS-2 Big Endian BOM',
      'UCS-2 Little Endian BOM',
      'Converter para UTF-8',
      'Converter para UTF-8 com BOM',
      'Converter para ANSI',
      'Converter para UCS-2 Big Endian BOM',
      'Converter para UCS-2 Little Endian BOM'
    ])
    await page.keyboard.press('Escape')
  })

  test('arquivo ANSI abre com os acentos certos e converte para UTF-8 e UCS-2 LE', async ({ app, page, workspace }) => {
    const path = workspace.file('antigo.txt')
    writeFileSync(path, Buffer.from('Olá, coração', 'latin1')) // á, ç, ã em um byte cada: não é UTF-8 válido
    await open(app, page, path, 'antigo.txt')
    await expect(page.locator('.view-lines')).toContainText('Olá, coração')
    await expect(page.getByRole('contentinfo')).toContainText('ANSI')

    await encodingMenu(page, 'Converter para UTF-8')
    await expect(page.getByRole('contentinfo')).toContainText('Documento convertido para UTF-8')
    await save(page)
    expect(readFileSync(path, 'utf8')).toBe('Olá, coração')

    await encodingMenu(page, 'Converter para UCS-2 Little Endian BOM')
    await save(page)
    const bytes = readFileSync(path)
    expect([...bytes.subarray(0, 2)]).toEqual([0xff, 0xfe])
    expect(bytes.subarray(2).toString('utf16le')).toBe('Olá, coração')
  })

  test('UCS-2 Big Endian com BOM abre e é reconhecido', async ({ app, page, workspace }) => {
    const path = workspace.file('be.txt')
    const le = Buffer.from('Ação BE', 'utf16le')
    const be = Buffer.alloc(le.length)
    for (let i = 0; i < le.length; i += 2) [be[i], be[i + 1]] = [le[i + 1]!, le[i]!]
    writeFileSync(path, Buffer.concat([Buffer.from([0xfe, 0xff]), be]))
    await open(app, page, path, 'be.txt')
    await expect(page.locator('.view-lines')).toContainText('Ação BE')
    await expect(page.getByRole('contentinfo')).toContainText('UCS-2 BE BOM')
  })

  test('"Codificar em" relê os bytes noutra codificação e volta', async ({ app, page, workspace }) => {
    const path = workspace.file('utf8.txt')
    writeFileSync(path, 'ação')
    await open(app, page, path, 'utf8.txt')
    await encodingMenu(page, 'ANSI')
    await expect(page.locator('.view-lines')).toContainText('aÃ§Ã£o')
    await expect(page.getByRole('contentinfo')).toContainText('ANSI')
    // Os bytes do disco são os mesmos: nada a gravar.
    await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
    await encodingMenu(page, 'UTF-8')
    await expect(page.locator('.view-lines')).toContainText('ação')
    await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
  })

  test('"Converter para ANSI" avisa dos caracteres que viram "?"', async ({ app, page, workspace }) => {
    const path = workspace.file('emoji.txt')
    writeFileSync(path, 'ok 😀')
    await open(app, page, path, 'emoji.txt')
    page.once('dialog', (d) => {
      expect(d.message()).toContain('1 caractere(s) não existem em ANSI')
      void d.accept()
    })
    await encodingMenu(page, 'Converter para ANSI')
    await save(page)
    expect([...readFileSync(path)]).toEqual([...Buffer.from('ok ?', 'latin1')])
  })
})
