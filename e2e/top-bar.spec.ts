// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { writeFileSync } from 'node:fs'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

async function openWith(app: ElectronApplication, page: Page, path: string, content: string | null, visible: string): Promise<void> {
  if (content !== null) writeFileSync(path, content)
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.locator('.view-lines, .ProseMirror, [data-testid=json-tree]').first()).toContainText(visible)
}

async function menu(page: Page, top: string, ...path: (string | RegExp)[]): Promise<void> {
  await page.getByRole('button', { name: top, exact: true }).click()
  for (let i = 0; i < path.length; i++) {
    const item = page.locator('[role=menu]').nth(i).getByRole('menuitem', { name: path[i]! })
    if (i < path.length - 1) await item.hover()
    else await item.click()
  }
}

const ribbonTab = (page: Page, name: string) => page.getByTestId('ribbon').getByRole('radio', { name, exact: true })
const panel = (page: Page) => page.getByTestId('ribbon-panel')

test.describe('Faixa de opções', () => {
  test('é o padrão, abre na aba Início e mostra a aba CSV só em arquivo CSV', async ({ app, page, workspace }) => {
    await expect(page.getByTestId('ribbon')).toBeVisible()
    await expect(ribbonTab(page, 'Início')).toHaveAttribute('aria-checked', 'true')
    for (const name of ['Inserir', 'Editar', 'Pesquisar', 'Exibir', 'Dados', 'Código', 'Integrações']) await expect(ribbonTab(page, name)).toBeVisible()
    await expect(panel(page).getByRole('group', { name: 'Área de transferência' })).toBeVisible()

    await openWith(app, page, workspace.file('notas.txt'), null, 'primeira laranja')
    await expect(ribbonTab(page, 'CSV')).toHaveCount(0)

    await openWith(app, page, workspace.file('tabela.csv'), 'nome;idade\nAna;30\n', 'nome;idade')
    await ribbonTab(page, 'CSV').click()
    await panel(page).getByRole('button', { name: 'Consultar CSV' }).click()
    await expect(page.getByTestId('csv-query')).toBeVisible()
    await page.keyboard.press('Escape')

    // Outro documento sem CSV: a aba some e volta para a primeira.
    await page.getByRole('tab', { name: /notas\.txt/ }).click()
    await expect(ribbonTab(page, 'CSV')).toHaveCount(0)
    await expect(ribbonTab(page, 'Início')).toHaveAttribute('aria-checked', 'true')
  })

  test('Ctrl+F1 recolhe a faixa, guarda a escolha e a aba abre o painel por cima', async ({ page }) => {
    await expect(panel(page)).toBeVisible()
    await page.keyboard.press('Control+F1')
    await expect(page.getByTestId('ribbon')).toHaveAttribute('data-collapsed', 'true')
    await expect(panel(page)).toHaveCount(0)
    await expect.poll(() => page.evaluate(async () => (await window.api.prefsGet()).ribbonCollapsed)).toBe(true)

    await ribbonTab(page, 'Exibir').click()
    await expect(panel(page)).toBeVisible()
    await page.locator('.monaco-editor').first().click()
    await expect(panel(page)).toHaveCount(0)

    // Duplo clique numa aba expande de novo.
    await ribbonTab(page, 'Início').dblclick()
    await expect(page.getByTestId('ribbon')).toHaveAttribute('data-collapsed', 'false')
    await expect(panel(page)).toBeVisible()
  })

  test('encolhe os grupos em janela estreita sem esconder os comandos', async ({ app, page }) => {
    await app.evaluate(({ BrowserWindow }) => {
      // A janela abre maximizada: sem tirar do maximizado, setSize não muda nada.
      const win = BrowserWindow.getAllWindows()[0]!
      win.unmaximize()
      win.setSize(760, 700)
    })
    await expect.poll(() => panel(page).getAttribute('data-level').then(Number)).toBeGreaterThan(0)
    const overflow = await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })
})

test.describe('Barra simples', () => {
  test('troca de estilo pelo menu Exibir e muda os ícones conforme o tipo de documento', async ({ app, page, workspace }) => {
    await menu(page, 'Exibir', 'Barra superior', /^Simples/)
    const bar = page.getByTestId('simple-bar')
    await expect(bar).toBeVisible()
    await expect(page.getByTestId('ribbon')).toHaveCount(0)
    await expect.poll(() => page.evaluate(async () => (await window.api.prefsGet()).topBarStyle)).toBe('simple')

    await openWith(app, page, workspace.file('leia-me.md'), null, 'Título do documento')
    await expect(bar).toHaveAttribute('data-kind', 'markdown')
    await expect(bar.getByRole('button', { name: 'Negrito (Ctrl+B)' })).toBeVisible()

    await openWith(app, page, workspace.file('tabela.csv'), 'a;b\n1;2\n', 'a;b')
    await expect(bar).toHaveAttribute('data-kind', 'csv')
    await expect(bar.getByRole('button', { name: 'Negrito (Ctrl+B)' })).toHaveCount(0)
    await expect(bar.getByRole('button', { name: 'Validar CSV (Ctrl+Alt+V)' })).toBeVisible()

    await openWith(app, page, workspace.file('src/a.ts'), null, 'laranja')
    await expect(bar).toHaveAttribute('data-kind', 'code')
    await expect(bar.locator('[data-action="symbols.definition"]')).toBeVisible()

    // Em janela estreita (a largura mínima), o que não cabe do Markdown vai para "Mais opções".
    await page.getByRole('tab', { name: /leia-me\.md/ }).click()
    await expect(bar).toHaveAttribute('data-kind', 'markdown')
    await app.evaluate(({ BrowserWindow }) => {
      // A janela abre maximizada: sem tirar do maximizado, setSize não muda nada.
      const win = BrowserWindow.getAllWindows()[0]!
      win.unmaximize()
      win.setSize(800, 700)
    })
    await expect(bar.locator('[data-action="tools.compare"]')).toHaveCount(0)
    await bar.getByRole('button', { name: 'Mais opções' }).click()
    await page.getByRole('menuitem', { name: /^Comparar arquivos/ }).click()
    await expect(page.getByTestId('compare-dialog')).toBeVisible()
  })

  test('personaliza os ícones de um tipo e restaura o padrão', async ({ app, page, workspace }) => {
    await menu(page, 'Exibir', 'Barra superior', /^Simples/)
    const bar = page.getByTestId('simple-bar')
    await openWith(app, page, workspace.file('tabela.csv'), 'a;b\n1;2\n', 'a;b')
    await expect(bar.getByRole('button', { name: 'Validar CSV (Ctrl+Alt+V)' })).toBeVisible()

    await menu(page, 'Exibir', 'Barra superior', 'Personalizar barra simples...')
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByLabel('Tipo de documento:')).toHaveValue('csv')
    await dialog.getByLabel('Na barra (em ordem)').selectOption({ label: 'Validar CSV' })
    await dialog.getByRole('button', { name: 'Tirar da barra' }).click()
    await dialog.getByLabel('Disponíveis').selectOption({ label: 'Ordenar linhas de forma decrescente (Z-A)' })
    await dialog.getByRole('button', { name: 'Incluir na barra' }).click()
    await dialog.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect(bar.getByRole('button', { name: 'Validar CSV (Ctrl+Alt+V)' })).toHaveCount(0)
    await expect(bar.locator('[data-action="edit.sortDesc"]')).toBeVisible()
    await expect.poll(() => page.evaluate(async () => Object.keys((await window.api.prefsGet()).simpleBarCustom))).toEqual(['csv'])

    await menu(page, 'Exibir', 'Barra superior', 'Personalizar barra simples...')
    await dialog.getByRole('button', { name: 'Restaurar padrão deste tipo' }).click()
    await dialog.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect(bar.getByRole('button', { name: 'Validar CSV (Ctrl+Alt+V)' })).toBeVisible()
    await expect.poll(() => page.evaluate(async () => (await window.api.prefsGet()).simpleBarCustom)).toEqual({})
  })
})

test.describe('Menus e barra com as mesmas regras', () => {
  test('o que a barra desabilita o menu também desabilita', async ({ app, page, workspace }) => {
    // Markdown formatado: as operações sobre o texto do editor ficam indisponíveis nos dois lugares.
    await openWith(app, page, workspace.file('leia-me.md'), null, 'Título do documento')
    await page.getByRole('button', { name: 'Pesquisar', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Ir para linha/ })).toBeDisabled()
    await page.keyboard.press('Escape')
    await ribbonTab(page, 'Pesquisar').click()
    await expect(panel(page).locator('[data-action="search.goToLine"]')).toBeDisabled()

    // No texto (Editar texto), os dois liberam.
    await page.getByRole('button', { name: 'Editar texto' }).click()
    await expect(panel(page).locator('[data-action="search.goToLine"]')).toBeEnabled()
    await page.getByRole('button', { name: 'Pesquisar', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Ir para linha/ })).toBeEnabled()
    await page.keyboard.press('Escape')
  })
})

test.describe('Faixa de opções: áreas liberadas só quando servem', () => {
  test('HTML, alinhamento, marcadores, símbolos, JSON e XML conforme o documento', async ({ app, page, workspace }) => {
    await app.evaluate(({ BrowserWindow }) => {
      // A janela abre maximizada: sem tirar do maximizado, setSize não muda nada.
      const win = BrowserWindow.getAllWindows()[0]!
      win.unmaximize()
      win.setSize(1700, 900)
    })
    const action = (id: string) => panel(page).locator(`[data-action="${id}"]`)
    const showTab = async (name: string): Promise<void> => {
      await ribbonTab(page, name).click()
      await expect(panel(page)).toBeVisible()
    }

    // Texto simples: sem HTML, sem símbolos, sem JSON/XML; alinhamento liberado; marcadores só "Alternar".
    await openWith(app, page, workspace.file('notas.txt'), null, 'primeira laranja')
    await showTab('Inserir')
    await expect(action('html.link')).toBeDisabled()
    await expect(action('html.element')).toBeDisabled()
    await showTab('Editar')
    await expect(action('align.equals')).toBeEnabled()
    await showTab('Pesquisar')
    await expect(action('bookmarks.toggle')).toBeEnabled()
    for (const id of ['bookmarks.next', 'bookmarks.previous', 'bookmarks.clear', 'symbols.document', 'symbols.definition']) await expect(action(id)).toBeDisabled()
    await page.locator('.monaco-editor').first().click()
    await action('bookmarks.toggle').click()
    await expect(page.locator('.mea-bookmark')).toHaveCount(1)
    for (const id of ['bookmarks.next', 'bookmarks.previous', 'bookmarks.clear']) await expect(action(id)).toBeEnabled()
    await action('bookmarks.clear').click()
    await expect(page.locator('.mea-bookmark')).toHaveCount(0)
    await expect(action('bookmarks.next')).toBeDisabled()
    await showTab('Dados')
    for (const id of ['json.format', 'json.validate', 'xml.format', 'xml.validate']) await expect(action(id)).toBeDisabled()

    // Código com símbolos.
    await openWith(app, page, workspace.file('src/a.ts'), null, 'laranja')
    await showTab('Pesquisar')
    await expect(action('symbols.document')).toBeEnabled()

    // HTML: inserção liberada, alinhamento não.
    await openWith(app, page, workspace.file('pagina.html'), '<p>oi</p>\n', 'oi')
    await showTab('Inserir')
    await expect(action('html.link')).toBeEnabled()
    await showTab('Editar')
    await expect(action('align.equals')).toBeDisabled()

    // JSON e XML: cada grupo só no seu tipo.
    await stubOpenDialog(app, [workspace.file('dados.json')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { name: /dados\.json/ })).toBeVisible()
    await showTab('Dados')
    await expect(action('json.format')).toBeEnabled()
    await expect(action('xml.format')).toBeDisabled()
    await openWith(app, page, workspace.file('pedido.xml'), '<pedido><item/></pedido>\n', 'pedido')
    await showTab('Dados')
    await expect(action('xml.format')).toBeEnabled()
    await expect(action('json.format')).toBeDisabled()

    // Texto cujo conteúdo parece JSON ou XML também libera o grupo correspondente.
    await openWith(app, page, workspace.file('resposta.txt'), '{"nome":"laranja","itens":[1,2]}\n', 'laranja')
    await showTab('Dados')
    await expect(action('json.format')).toBeEnabled()
    await expect(action('xml.format')).toBeDisabled()
    await action('json.format').click()
    await expect(page.locator('.view-lines')).toContainText('"nome": "laranja"')
    await openWith(app, page, workspace.file('saida.txt'), '<lista><fruta>laranja</fruta></lista>\n', 'laranja')
    await showTab('Dados')
    await expect(action('xml.format')).toBeEnabled()
    await expect(action('json.format')).toBeDisabled()
  })
})

