// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências → Idioma → "Instalar um novo idioma...": lista os pacotes de um site falso em loopback
 * (MEA_TEST_LANGUAGES_URL), instala o italiano (langpacks/it-IT), troca a interface e desinstala, voltando
 * para o idioma do sistema (pt-BR nos testes).
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import type { Page } from '@playwright/test'
import { writeZip } from '../src/main/languages/zip'
import { expect, openLanguageMenu, test } from './fixtures'

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex')

function italianZip(): Buffer {
  const messages = readFileSync(resolve('langpacks/it-IT/messages.json'))
  const base = JSON.parse(readFileSync(resolve('langpacks/it-IT/manifest.json'), 'utf8')) as Record<string, unknown>
  const manifest = Buffer.from(JSON.stringify({ ...base, files: { 'messages.json': sha(messages) } }))
  return writeZip([
    { name: 'manifest.json', data: manifest },
    { name: 'messages.json', data: messages }
  ])
}

test.use({
  appEnv: async ({}, use) => {
    const zip = italianZip()
    const index = {
      format: 1,
      packs: [{ code: 'it-IT', name: 'Italiano', englishName: 'Italian', version: '1.0.0', appVersion: '1.2.0', file: 'meu-editor-idioma-it-IT-1.0.0.zip', size: zip.length, sha256: sha(zip), coverage: 100 }]
    }
    const server = createServer((req, res) => {
      if (req.url === '/languages/index.json') return void res.end(JSON.stringify(index))
      if (req.url === '/languages/meu-editor-idioma-it-IT-1.0.0.zip') return void res.end(zip)
      res.statusCode = 404
      res.end()
    })
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
    await use({ MEA_TEST_LANGUAGES_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}` })
    server.close()
  }
})

async function openLanguagesWindow(page: Page, languageItem: string, installItem: string): Promise<void> {
  await page.locator('nav button').nth(7).click() // menu Preferências
  await page.getByRole('menuitem', { name: languageItem, exact: true }).hover()
  await page.getByRole('menuitem', { name: installItem, exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
}

test('instala o italiano pelo site, troca a interface e desinstala de volta para o idioma do sistema', async ({ page }) => {
  // O último item do submenu Idioma é "Instalar um novo idioma...".
  const submenu = await openLanguageMenu(page)
  await expect(submenu.getByRole('menuitem').last()).toHaveText(/Instalar um novo idioma/)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')

  await openLanguagesWindow(page, 'Idioma do Meu Editor de Arquivos', 'Instalar um novo idioma...')
  const available = page.getByTestId('language-available')
  await expect(available).toHaveCount(1)
  await expect(available).toContainText('Italiano')
  await available.getByRole('button', { name: 'Instalar' }).click()

  // A interface passa para o italiano na hora.
  await expect(page.getByTestId('language-installed')).toContainText('Italiano')
  await expect(page.locator('nav button').nth(7)).toHaveText('Preferenze')
  await expect(page.locator('nav button').nth(1)).toHaveText('Modifica')
  await page.keyboard.press('Escape')

  // O submenu Lingua lista o italiano marcado.
  await page.locator('nav button').nth(7).click()
  await page.getByRole('menuitem', { name: 'Lingua di Meu Editor de Arquivos', exact: true }).hover()
  await expect(page.getByRole('menu').nth(1)).toContainText('Italiano')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')

  // Desinstalar o idioma em uso volta para o idioma do sistema (pt-BR).
  await openLanguagesWindow(page, 'Lingua di Meu Editor de Arquivos', 'Installa una nuova lingua...')
  page.once('dialog', (d) => void d.accept())
  await page.getByTestId('language-installed').getByRole('button', { name: 'Disinstalla' }).click()
  await expect(page.getByTestId('language-installed')).toHaveCount(0)
  await expect(page.locator('nav button').nth(7)).toHaveText('Preferências')
})
