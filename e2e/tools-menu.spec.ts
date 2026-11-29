// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { writeFileSync } from 'node:fs'
import { expect, stubOpenDialog, test } from './fixtures'

/** Itens do primeiro nível do menu aberto ('---' = divisor). */
const topEntries = (page: import('@playwright/test').Page) =>
  page.locator('[role=menu]').first().evaluate((menu) =>
    [...menu.children].map((el) => (el.getAttribute('role') === 'separator' ? '---' : (el.textContent ?? '').trim()))
  )

test.describe('menu Ferramentas: submenus de macros e de hash', () => {
  test('"Utilizar macros" agrupa Gravar macro, Executar última macro e Macros...', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    const entries = await topEntries(page)
    expect(entries.some((e) => e.startsWith('Utilizar macros'))).toBe(true)
    expect(entries.some((e) => e.startsWith('Gravar macro') || e.startsWith('Macros...'))).toBe(false)

    await page.getByRole('menuitem', { name: 'Utilizar macros' }).hover()
    const sub = page.locator('[role=menu]').nth(1)
    await expect(sub.getByRole('menuitem')).toHaveText([/^Gravar macro/, /^Executar última macro/, /^Macros\.\.\./])
    await sub.getByRole('menuitem', { name: /^Macros\.\.\./ }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })

  test('"Hash criptográfico" agrupa MD5, SHA-1, SHA-256 e SHA-512 no fim do menu', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    const entries = await topEntries(page)
    expect(entries[entries.length - 1]).toBe('Hash criptográfico')
    expect(entries.some((e) => /^(MD5|SHA-)/.test(e))).toBe(false)

    await page.getByRole('menuitem', { name: 'Hash criptográfico' }).hover()
    const sub = page.locator('[role=menu]').nth(1)
    await expect(sub.getByRole('menuitem')).toHaveText(['MD5', 'SHA-1', 'SHA-256', 'SHA-512'])
    await sub.getByRole('menuitem', { name: 'SHA-256' }).hover()
    await page.locator('[role=menu]').nth(2).getByRole('menuitem', { name: 'Gerar', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
})

test.describe('Exibir → Comparação de arquivos → Comparar arquivos', () => {
  const openCompare = async (page: import('@playwright/test').Page) => {
    await page.getByRole('button', { name: 'Exibir', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Comparação de arquivos' }).hover()
    await page.locator('[role=menu]').nth(1).getByRole('menuitem', { name: /^Comparar arquivos\.\.\./ }).click()
    return page.getByTestId('compare-dialog')
  }

  test('compara dois arquivos do disco, conta as diferenças e inverte os lados', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('v1.txt'), 'linha 1\nlinha 2\nlinha 3\nlinha 4\n')
    writeFileSync(workspace.file('v2.txt'), 'linha 1\nlinha DOIS\nlinha 3\nlinha 4\nlinha 5\n')
    const dialog = await openCompare(page)
    // Com dois arquivos escolhidos de uma vez, cada um vai para um lado.
    await stubOpenDialog(app, [workspace.file('v1.txt'), workspace.file('v2.txt')])
    await dialog.getByRole('button', { name: 'Abrir arquivo...' }).first().click()
    await expect(dialog.getByLabel('Original')).toHaveValue(/v1\.txt$/)
    await expect(dialog.getByLabel('Modificado')).toHaveValue(/v2\.txt$/)
    await expect(dialog.getByTestId('compare-summary')).toHaveText('2 diferenças')
    await expect(dialog.locator('.monaco-diff-editor')).toBeVisible()
    await expect(dialog.locator('.line-insert, .char-insert').first()).toBeVisible()

    await dialog.getByRole('button', { name: 'Inverter os lados' }).click()
    await expect(dialog.getByLabel('Original')).toHaveValue(/v2\.txt$/)
    await expect(dialog.getByTestId('compare-summary')).toHaveText('2 diferenças')
    await dialog.getByRole('button', { name: 'Próxima diferença' }).click()

    // Mesmo arquivo dos dois lados: iguais.
    await dialog.getByLabel('Modificado').selectOption({ value: `file:${workspace.file('v2.txt')}` })
    await expect(dialog.getByTestId('compare-summary')).toHaveText('Os arquivos são iguais.')
    await expect(dialog.getByRole('button', { name: 'Próxima diferença' })).toBeDisabled()
  })

  test('compara o texto atual de um documento aberto (sem salvar) com um arquivo', async ({ app, page, workspace }) => {
    await page.locator('.monaco-editor').first().click()
    await page.keyboard.insertText('primeira laranja\nsegunda pera\n')
    const dialog = await openCompare(page)
    await expect(dialog.getByLabel('Original')).toHaveValue(/^doc:/)
    await expect(dialog.getByTestId('compare-summary')).toHaveText('Escolha os dois arquivos para comparar.')
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await dialog.getByRole('button', { name: 'Abrir arquivo...' }).nth(1).click()
    await expect(dialog.getByTestId('compare-summary')).toHaveText('1 diferença')
    // Em uma coluna, o diff continua o mesmo; nenhuma aba nova foi aberta.
    await dialog.getByLabel('Exibir em uma coluna').check()
    await expect(dialog.getByTestId('compare-summary')).toHaveText('1 diferença')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tab')).toHaveCount(1)
  })
})
