// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, stubSaveDialog, test } from './fixtures'

/** Abre o arquivo (criado na pasta de teste) e espera o editor mostrar o começo do texto. */
async function openWith(app: ElectronApplication, page: Page, path: string, content: string, visible: string): Promise<void> {
  writeFileSync(path, content)
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  await expect(page.locator('.view-lines')).toContainText(visible)
}

/** Abre um .json (que abre em árvore) e passa para o texto, onde as ferramentas de JSON agem. */
async function openJsonAsText(app: ElectronApplication, page: Page, path: string, content: string, visible: string): Promise<void> {
  writeFileSync(path, content)
  await stubOpenDialog(app, [path])
  await page.keyboard.press('Control+O')
  // A árvore (ou o aviso de JSON inválido) aparece primeiro: espera um dos dois antes de decidir.
  const text = page.locator('.view-lines').filter({ hasText: visible })
  const edit = page.getByRole('button', { name: 'Editar texto' }).first()
  await expect(text.or(edit).first()).toBeVisible()
  if (!(await text.isVisible())) await edit.click()
  await expect(page.locator('.view-lines')).toContainText(visible)
}

/** Clica no menu principal e segue os submenus até o item. */
async function menu(page: Page, top: string, ...path: (string | RegExp)[]): Promise<void> {
  await page.getByRole('button', { name: top, exact: true }).click()
  for (let i = 0; i < path.length; i++) {
    const item = page.locator('[role=menu]').nth(i).getByRole('menuitem', { name: path[i]! })
    if (i < path.length - 1) await item.hover()
    else await item.click()
  }
}

test.describe('Dados estruturados', () => {
  test('formata JSON e aponta erros no painel Problemas', async ({ app, page, workspace }) => {
    await openJsonAsText(app, page, workspace.file('compacto.json'), '{"nome":"Ana","itens":[1,2]}', '"nome"')
    await menu(page, 'Ferramentas', 'Dados estruturados', 'JSON', 'Formatar JSON')
    await expect(page.locator('.view-lines')).toContainText('"itens": [')
    await expect(page.getByText('JSON formatado.')).toBeVisible()

    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type(',')
    await menu(page, 'Ferramentas', 'Dados estruturados', 'JSON', 'Validar JSON')
    await expect(page.getByTestId('problems-panel')).toBeVisible()
    await expect(page.getByTestId('problem-row').first()).toContainText('Erro')
  })

  test('verifica a estrutura do XML', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('pedido.xml'), '<pedido xmlns:x="urn:t"><x:item q="1"/><item/></pedido>', 'pedido')
    await menu(page, 'Ferramentas', 'Dados estruturados', 'XML', 'Verificar estrutura...')
    const dialog = page.getByTestId('xml-structure')
    await expect(dialog).toContainText('Estrutura sem problemas.')
    await expect(dialog).toContainText('pedido')
    await expect(dialog).toContainText('urn:t')
  })
})

test.describe('Dados tabulares (CSV)', () => {
  const csv = 'nome;idade;cidade\nAna;30;Recife\nBruno;25\nCarla;41;Recife\n'

  test('valida o CSV e aponta a linha com campos a menos', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('pessoas.csv'), csv, 'nome;idade')
    await menu(page, 'Ferramentas', 'Dados tabulares (CSV)', 'Validar CSV...')
    await expect(page.getByTestId('csv-summary')).toContainText('Registros: 3. Colunas: 3. Delimitador: ;.')
    await expect(page.getByTestId('csv-report')).toContainText('Campos a menos')
  })

  test('consulta os dados com SQL e abre o resultado como CSV', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('pessoas.csv'), csv, 'nome;idade')
    await menu(page, 'Ferramentas', 'Dados tabulares (CSV)', 'Consultar dados (SQL)...')
    const dialog = page.getByTestId('csv-query')
    await dialog.getByRole('textbox', { name: 'SQL' }).fill("SELECT nome FROM data WHERE cidade = 'Recife' ORDER BY nome DESC")
    await dialog.getByRole('button', { name: 'Executar', exact: true }).click()
    await expect(page.getByTestId('csv-query-summary')).toContainText('Linhas: 2')
    await expect(page.getByTestId('csv-query-result')).toContainText('Carla')
    await dialog.getByRole('button', { name: 'Abrir resultado como CSV' }).click()
    await expect(page.locator('.view-lines')).toContainText('Carla')
  })
})

test.describe('Edição', () => {
  test('substituição múltipla aplica as regras em ordem', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('frutas.txt'), 'maçã e pera\nmaçã verde\n', 'maçã e pera')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+Shift+H')
    const dialog = page.getByTestId('multi-replace')
    await dialog.getByLabel('Localizar (regra 1)').fill('maçã')
    await dialog.getByLabel('Substituir por (regra 1)').fill('uva')
    await dialog.getByRole('button', { name: 'Adicionar regra' }).click()
    await dialog.getByLabel('Localizar (regra 2)').fill('uva verde')
    await dialog.getByLabel('Substituir por (regra 2)').fill('uva roxa')
    await dialog.getByRole('button', { name: 'Contar', exact: true }).click()
    await expect(page.getByTestId('multi-replace-message')).toHaveText('Substituições previstas: 3.')
    await dialog.getByRole('button', { name: 'Substituir tudo', exact: true }).click()
    await expect(page.locator('.view-lines')).toContainText('uva e pera')
    await expect(page.locator('.view-lines')).toContainText('uva roxa')
  })

  test('alinha atribuições pelo sinal de igual', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('config.txt'), 'a = 1\nlongo = 2\n', 'longo = 2')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+A')
    await menu(page, 'Editar', 'Alinhamento', 'Alinhar pelo sinal de atribuição')
    // O Monaco mostra espaços não separáveis; o texto da linha pode vir com quebra no fim.
    await expect.poll(async () => (await page.locator('.view-line').first().innerText()).replace(/ /g, ' ').trim()).toBe('a     = 1')
  })

  test('Ir para leva o cursor à linha e coluna', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('linhas.txt'), 'um\ndois\ntrês\nquatro\n', 'quatro')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+Alt+G')
    const dialog = page.getByTestId('goto-dialog')
    await dialog.getByLabel(/Valor/).fill('3:2')
    await dialog.getByLabel(/Valor/).press('Enter')
    await expect(page.getByText('Ln 3, Col 2')).toBeVisible()
  })
})

test.describe('Análise de código', () => {
  test('analisa o documento e lista os problemas', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('script.py'), 'x = 1   \n# TODO revisar\n', 'revisar')
    await menu(page, 'Ferramentas', 'Análise de código', 'Analisar documento')
    const panel = page.getByTestId('problems-panel')
    await expect(panel).toBeVisible()
    await expect(panel.getByTestId('problem-row')).toHaveCount(2)
    await expect(panel).toContainText('Espaços no fim da linha.')
    await expect(panel).toContainText('Comentário TODO.')
    await menu(page, 'Ferramentas', 'Análise de código', 'Limpar problemas')
    await expect(panel.getByTestId('problem-row')).toHaveCount(0)
  })
})

test.describe('Visualização hexadecimal e exportação', () => {
  test('mostra os bytes do arquivo e volta ao texto', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('bytes.txt'), 'ABC', 'ABC')
    await menu(page, 'Exibir', 'Visualização hexadecimal')
    const hex = page.getByTestId('hex-editor')
    await expect(hex).toBeVisible()
    await expect(hex).toContainText('414243ABC')
    await expect(page.getByTestId('hex-status')).toContainText('Tamanho: 3 bytes')
    await hex.getByRole('button', { name: 'Voltar ao texto' }).click()
    await expect(page.locator('.view-lines')).toContainText('ABC')
  })

  test('exporta o documento como HTML', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('codigo.ts'), 'const valor = 42\n', 'const valor')
    const target = workspace.file('codigo.html')
    await stubSaveDialog(app, target)
    await menu(page, 'Arquivo', 'Exportar', 'Exportar como HTML...')
    await page.getByTestId('export-dialog').getByRole('button', { name: 'Exportar', exact: true }).click()
    await expect.poll(() => existsSync(target)).toBe(true)
    const html = readFileSync(target, 'utf8')
    expect(html).toMatch(/^<!doctype html>/i)
    expect(html).toContain('valor')
  })

  test('compara o documento com a versão salva', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('rascunho.txt'), 'linha original\n', 'linha original')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('linha nova')
    await menu(page, 'Exibir', 'Comparação de arquivos', 'Comparar com a versão salva')
    const dialog = page.getByTestId('compare-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByTestId('compare-summary')).toHaveText('1 diferença')
  })
})

test.describe('Exibir e barra de ferramentas', () => {
  test('Exibir liga e desliga a barra de ferramentas, a barra de status e o minimapa', async ({ app, page, workspace }) => {
    await openWith(app, page, workspace.file('notas-curtas.txt'), 'uma linha\n', 'uma linha')
    await page.getByRole('button', { name: 'Exibir', exact: true }).click()
    const items = page.locator('[role=menu]').first()
    await expect(items.getByRole('menuitem', { name: /^Barra de ferramentas/ })).toBeVisible()
    await expect(items.getByRole('menuitem', { name: /^Barra de status/ })).toBeVisible()
    await expect(items.getByRole('menuitem', { name: /^Minimapa/ })).toBeVisible()
    await page.keyboard.press('Escape')

    await menu(page, 'Exibir', /^Barra de ferramentas/)
    await expect(page.locator('.mea-toolbar-icon')).toHaveCount(0)
    await menu(page, 'Exibir', /^Barra de ferramentas/)
    await expect(page.locator('.mea-toolbar-icon').first()).toBeVisible()

    await expect(page.locator('footer')).toBeVisible()
    await menu(page, 'Exibir', /^Barra de status/)
    await expect(page.locator('footer')).toBeHidden()
    await menu(page, 'Exibir', /^Barra de status/)
    await expect(page.locator('footer')).toBeVisible()

    const minimapWidth = (): Promise<number> =>
      page.locator('.monaco-editor .minimap').first().evaluate((el) => el.getBoundingClientRect().width).catch(() => 0)
    expect(await minimapWidth()).toBe(0)
    await menu(page, 'Exibir', /^Minimapa/)
    await expect.poll(minimapWidth).toBeGreaterThan(0)
    await menu(page, 'Exibir', /^Minimapa/)
    await expect.poll(minimapWidth).toBe(0)
  })

  test('a barra simples mostra Comparar sempre, CSV só em arquivo CSV e Problemas só com resultados', async ({ app, page, workspace }) => {
    const toolbarButton = (label: string) => page.getByTestId('simple-bar').locator(`.mea-toolbar-icon[aria-label="${label}"]`)
    await menu(page, 'Exibir', 'Barra superior', /^Simples/)
    await expect(page.getByTestId('simple-bar')).toBeVisible()
    await openJsonAsText(app, page, workspace.file('dados-invalidos.json'), '{"a": 1,}', '"a"')
    await expect(toolbarButton('Validar CSV (Ctrl+Alt+V)')).toHaveCount(0)
    await expect(toolbarButton('Exibir problemas')).toHaveCount(0)

    await toolbarButton('Comparar arquivos (Ctrl+Alt+C)').click()
    await expect(page.getByTestId('compare-dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('compare-dialog')).toBeHidden()

    // A análise deixa resultados: o botão de problemas aparece e abre o painel.
    await menu(page, 'Ferramentas', 'Dados estruturados', 'JSON', 'Validar JSON')
    await expect(page.getByTestId('problems-panel')).toBeVisible()
    await menu(page, 'Exibir', /^Painel inferior/)
    await expect(page.getByTestId('problems-panel')).toBeHidden()
    await toolbarButton('Exibir problemas').click()
    await expect(page.getByTestId('problems-panel')).toBeVisible()

    await openWith(app, page, workspace.file('tabela.csv'), 'nome;idade\nAna;30\nBruno;25\n', 'nome;idade')
    await expect(toolbarButton('Validar CSV (Ctrl+Alt+V)')).toBeVisible()
    await toolbarButton('Consultar CSV').click()
    await expect(page.getByTestId('csv-query')).toBeVisible()
  })
})
