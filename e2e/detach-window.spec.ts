// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

/** Clica com o botão direito numa aba de documento e escolhe o item do menu. */
async function tabMenu(page: Page, tabName: string, item: string): Promise<void> {
  await page.getByRole('tab', { name: tabName }).first().click({ button: 'right' })
  await page.getByRole('menuitem', { name: item, exact: true }).click()
}

/** Espera a janela destacada abrir com a ação dada. */
async function detachedWindow(app: ElectronApplication, action: () => Promise<void>): Promise<Page> {
  const [win] = await Promise.all([app.waitForEvent('window'), action()])
  await win.waitForLoadState('domcontentloaded')
  return win
}

const clipboard = (app: ElectronApplication): Promise<string> => app.evaluate(({ clipboard }) => clipboard.readText())

test.describe('menu do botão direito das abas', () => {
  test('fixar, copiar nome/caminho/pasta/conteúdo e os comandos de salvar, renomear e imprimir', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')

    await page.getByRole('tab', { name: 'notas.txt' }).click({ button: 'right' })
    for (const item of ['Fechar', 'Fixar aba', 'Salvar', 'Salvar como...', 'Renomear', 'Imprimir...', 'Copiar para a Área de Transferência', 'Destacar em nova janela']) {
      await expect(page.getByRole('menuitem', { name: new RegExp(`^${item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).first()).toBeVisible()
    }
    await page.keyboard.press('Escape')

    const copyItem = async (name: string): Promise<string> => {
      await page.getByRole('tab', { name: 'notas.txt' }).click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Copiar para a Área de Transferência' }).click()
      await page.getByRole('menuitem', { name, exact: true }).click()
      await expect.poll(() => clipboard(app)).not.toBe('')
      return clipboard(app)
    }
    await app.evaluate(({ clipboard }) => clipboard.writeText(''))
    expect(await copyItem('Copiar o nome do arquivo')).toBe('notas.txt')
    await app.evaluate(({ clipboard }) => clipboard.writeText(''))
    expect(await copyItem('Copiar o caminho completo')).toBe(workspace.file('notas.txt'))
    await app.evaluate(({ clipboard }) => clipboard.writeText(''))
    expect(await copyItem('Copiar o caminho da pasta do arquivo')).toBe(workspace.dir)
    await app.evaluate(({ clipboard }) => clipboard.writeText(''))
    expect(await copyItem('O conteúdo do arquivo')).toContain('segunda laranja')

    // Fixar: a aba vai para o começo, ganha o alfinete e o clique do meio não a fecha.
    await page.keyboard.press('Control+N')
    await tabMenu(page, 'notas.txt', 'Fixar aba')
    const pinned = page.locator('[role=tab][data-pinned]')
    await expect(pinned).toHaveCount(1)
    await expect(page.getByRole('tablist').first().getByRole('tab').first()).toContainText('notas.txt')
    await pinned.click({ button: 'middle' })
    await expect(page.getByRole('tab', { name: 'notas.txt' })).toHaveCount(1)
    await tabMenu(page, 'notas.txt', 'Desafixar aba')
    await expect(pinned).toHaveCount(0)

    // Renomear abre a mesma janela de renomear da barra lateral.
    await tabMenu(page, 'notas.txt', 'Renomear')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
  })
})

test.describe('abas destacadas em outra janela', () => {
  test('documento vai para outra janela sem ficar editável nas duas e volta com as alterações', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    await page.locator('.view-lines').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('terceira laranja')
    await expect(page.getByRole('tab', { name: 'notas.txt' })).toContainText('●')

    const win = await detachedWindow(app, () => tabMenu(page, 'notas.txt', 'Destacar em nova janela'))
    // A aba saiu da principal e chegou à destacada com o texto não salvo.
    await expect(page.getByRole('tab', { name: 'notas.txt' })).toHaveCount(0)
    await expect(win.getByRole('tab', { name: 'notas.txt' })).toBeVisible()
    await expect(win.locator('.view-lines')).toContainText('terceira laranja')
    await expect(win.getByRole('tab', { name: 'notas.txt' })).toContainText('●')

    // Abrir o mesmo arquivo na principal não cria outra aba editável: a destacada vem para a frente.
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await page.waitForTimeout(500)
    await expect(page.getByRole('tab', { name: 'notas.txt' })).toHaveCount(0)

    // Trazer de volta: a janela destacada fecha (era a última aba) e o texto volta.
    const closed = win.waitForEvent('close')
    await tabMenu(win, 'notas.txt', 'Trazer de volta')
    await closed
    await expect(page.getByRole('tab', { name: 'notas.txt' })).toContainText('●')
    await page.getByRole('tab', { name: 'notas.txt' }).click()
    await expect(page.locator('.view-lines')).toContainText('terceira laranja')
  })

  test('fechar a janela destacada devolve as abas; o terminal continua o mesmo shell', async ({ app, page }) => {
    await page.getByRole('button', { name: 'Ferramentas' }).click()
    await page.getByRole('menuitem', { name: 'Abrir o terminal' }).click()
    const panel = page.getByRole('region', { name: 'Terminais' })
    await expect(panel.getByRole('tab', { name: /Terminal 1/ })).toBeVisible()

    const win = await detachedWindow(app, async () => {
      await panel.getByRole('tab', { name: /Terminal 1/ }).click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Destacar em nova janela' }).click()
    })
    await expect(page.getByRole('region', { name: 'Terminais' })).toHaveCount(0)
    const remotePanel = win.getByRole('region', { name: 'Terminais' })
    await expect(remotePanel.getByRole('tab', { name: /Terminal 1/ })).toBeVisible()
    // O shell transferido responde na janela nova.
    await win.locator('[data-terminal] .xterm').first().click()
    await win.keyboard.type('echo destacado-$((6*7))')
    await win.keyboard.press('Enter')
    await expect(remotePanel.locator('.xterm-rows')).toContainText(/destacado-(42|\$\(\(6\*7\)\))/, { timeout: 20000 })

    // Fechar pelo X da janela (o mesmo caminho do sistema) devolve o terminal à principal.
    const closed = win.waitForEvent('close')
    await app.evaluate(({ BrowserWindow }) => {
      const wins = BrowserWindow.getAllWindows()
      wins[wins.length - 1]!.close()
    })
    await closed
    await expect(page.getByRole('region', { name: 'Terminais' }).getByRole('tab', { name: /Terminal 1/ })).toBeVisible()
  })

  test('sair do app recolhe as janelas destacadas antes de perguntar pelos documentos', async ({ app, page }) => {
    await page.keyboard.press('Control+N')
    await page.locator('.view-lines').click()
    await page.keyboard.type('texto da janela destacada')
    const name = (await page.getByRole('tab', { selected: true }).textContent())!.replace('●', '').trim()
    const win = await detachedWindow(app, () => tabMenu(page, name, 'Destacar em nova janela'))
    await expect(win.getByRole('tab', { name })).toBeVisible()
    // O primeiro passo de Sair na principal: as destacadas devolvem tudo e fecham.
    const closed = win.waitForEvent('close')
    await page.evaluate(() => void window.api.detach.recallAll())
    await closed
    await expect(page.getByRole('tab', { name })).toBeVisible()
  })
})
