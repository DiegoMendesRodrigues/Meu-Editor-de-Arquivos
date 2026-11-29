// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import type { Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

/** Ids das seções da barra lateral, na ordem da tela. */
const order = (page: Page): Promise<string[]> => page.locator('aside section[data-section]').evaluateAll((els) => els.map((el) => el.getAttribute('data-section') ?? ''))
const header = (page: Page, name: string) => page.locator('aside').getByRole('button', { name, exact: true })
const areaSelect = (page: Page) => page.getByRole('combobox', { name: 'Área da barra lateral' })

/** Abre Exibir → Áreas da barra lateral → (área) e devolve o item da seção. */
async function sectionItem(page: Page, area: string, name: string) {
  await page.getByRole('button', { name: 'Exibir', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Áreas da barra lateral' }).hover()
  await page.getByRole('menuitem', { name: area, exact: true }).hover()
  return page.getByRole('menuitem', { name, exact: true })
}

test.describe('barra lateral: seções recolhíveis e reordenáveis', () => {
  test('o triângulo fecha e abre a seção, e o estado sobrevive ao recarregar', async ({ page }) => {
    const docs = header(page, 'Documentos abertos')
    await expect(docs).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#sidebar-section-openDocs')).toBeVisible()
    await docs.click()
    await expect(docs).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#sidebar-section-openDocs')).toBeHidden()

    await page.reload()
    await expect(header(page, 'Documentos abertos')).toHaveAttribute('aria-expanded', 'false')
    await header(page, 'Documentos abertos').click()
    await expect(page.locator('#sidebar-section-openDocs')).toBeVisible()
  })

  test('arrastar o nome muda a ordem, e Alt+↑/↓ também; a ordem fica guardada', async ({ page }) => {
    expect(await order(page)).toEqual(['openDocs', 'explorer'])

    // Arrasta "Explorador" para cima de "Documentos abertos".
    await header(page, 'Explorador').dragTo(page.locator('section[data-section="openDocs"]'), { targetPosition: { x: 20, y: 2 } })
    expect(await order(page)).toEqual(['explorer', 'openDocs'])

    // Pelo teclado: "Explorador" desce uma posição.
    await header(page, 'Explorador').focus()
    await page.keyboard.press('Alt+ArrowDown')
    expect(await order(page)).toEqual(['openDocs', 'explorer'])

    await header(page, 'Explorador').focus()
    await page.keyboard.press('Alt+ArrowUp')
    await page.reload()
    await expect(header(page, 'Explorador')).toBeVisible()
    expect(await order(page)).toEqual(['explorer', 'openDocs'])
  })

  test('o X remove a seção, o menu Exibir reflete, marcar de novo a traz de volta e o estado sobrevive ao recarregar', async ({ page }) => {
    await page.getByRole('button', { name: 'Remover a área Documentos abertos da barra lateral' }).click({ force: true })
    expect(await order(page)).toEqual(['explorer'])

    let item = await sectionItem(page, 'Arquivos', 'Exibir Documentos Abertos')
    await expect(item.locator('svg')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.reload()
    await expect(header(page, 'Explorador')).toBeVisible()
    expect(await order(page)).toEqual(['explorer'])

    item = await sectionItem(page, 'Arquivos', 'Exibir Documentos Abertos')
    await item.click()
    expect(await order(page)).toEqual(['openDocs', 'explorer'])
    item = await sectionItem(page, 'Arquivos', 'Exibir Documentos Abertos')
    await expect(item.locator('svg')).toHaveCount(1)
  })

  test('Exibir → Áreas da barra lateral tem um submenu por área; marcar liga as seções de API', async ({ page }) => {
    await page.getByRole('button', { name: 'Exibir', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Áreas da barra lateral' }).hover()
    await expect(page.getByRole('menu')).toHaveCount(2)
    const areas = (await page.getByRole('menu').nth(1).getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    expect(areas).toEqual(['Arquivos', 'Testar Requisições e APIs', 'Controle de versão', 'Transferências (SFTP, FTPS ou FTP)'])
    await page.getByRole('menuitem', { name: 'Testar Requisições e APIs', exact: true }).hover()
    await expect(page.getByRole('menu')).toHaveCount(3)
    const apiItems = (await page.getByRole('menu').nth(2).getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    expect(apiItems).toEqual(['Exibir Ambiente (API)', 'Exibir Coleções', 'Exibir Histórico'])
    await page.keyboard.press('Escape')

    // Começa sem as seções de API: os itens ficam desmarcados.
    for (const nome of ['Exibir Ambiente (API)', 'Exibir Coleções', 'Exibir Histórico']) {
      await expect((await sectionItem(page, 'Testar Requisições e APIs', nome)).locator('svg')).toHaveCount(0)
      await page.keyboard.press('Escape')
    }
    await expect((await sectionItem(page, 'Arquivos', 'Exibir Documentos Abertos')).locator('svg')).toHaveCount(1)
    await page.keyboard.press('Escape')

    // Marcar "Exibir Coleções" faz a seção aparecer (na área de API, que fica escolhida) e ficar marcada.
    await (await sectionItem(page, 'Testar Requisições e APIs', 'Exibir Coleções')).click()
    await expect(areaSelect(page)).toHaveValue('api')
    expect(await order(page)).toContain('apiCollections')
    await expect((await sectionItem(page, 'Testar Requisições e APIs', 'Exibir Coleções')).locator('svg')).toHaveCount(1)
    await page.keyboard.press('Escape')

    // Desmarcar oculta de novo.
    await (await sectionItem(page, 'Testar Requisições e APIs', 'Exibir Coleções')).click()
    expect(await order(page)).not.toContain('apiCollections')
  })
})

test.describe('barra lateral: cabeçalho com as áreas do app', () => {
  test('o seletor troca as seções exibidas e a escolha fica guardada', async ({ page }) => {
    const select = areaSelect(page)
    await expect(select).toHaveValue('files')
    // Transferências só aparece depois do primeiro uso.
    const options = await select.locator('option').allInnerTexts()
    expect(options).toEqual(['Arquivos', 'Testar Requisições e APIs', 'Controle de versão'])
    // A seção Recentes saiu da barra lateral (agora é Arquivo → Arquivos recentes).
    await expect(page.locator('aside section[data-section="recent"]')).toHaveCount(0)

    await select.selectOption({ label: 'Controle de versão' })
    expect(await order(page)).toEqual(['git'])

    await select.selectOption({ label: 'Testar Requisições e APIs' })
    expect(await order(page)).toEqual(['apiEnv', 'apiCollections', 'apiHistory'])

    await page.reload()
    await expect(areaSelect(page)).toHaveValue('api')
    expect(await order(page)).toEqual(['apiEnv', 'apiCollections', 'apiHistory'])

    await areaSelect(page).selectOption({ label: 'Arquivos' })
    expect(await order(page)).toEqual(['openDocs', 'explorer'])
  })

  test('o chevron oculta a barra lateral e o botão da faixa a reexibe (o mesmo de Ctrl+Shift+B)', async ({ page }) => {
    const hide = page.getByRole('button', { name: 'Ocultar a barra lateral' })
    await expect(hide).toHaveAttribute('title', 'Ocultar a barra lateral (Ctrl+Shift+B)')
    await hide.click()
    await expect(page.locator('aside')).toHaveCount(0)
    const show = page.getByRole('button', { name: 'Exibir a barra lateral' })
    await expect(show).toHaveAttribute('title', 'Exibir a barra lateral (Ctrl+Shift+B)')

    // O menu Exibir acompanha o estado.
    await page.getByRole('button', { name: 'Exibir', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Barra lateral/ }).locator('svg')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await show.click()
    await expect(page.locator('aside')).toBeVisible()
    await expect(show).toHaveCount(0)

    await page.keyboard.press('Control+Shift+B')
    await expect(page.getByRole('button', { name: 'Exibir a barra lateral' })).toBeVisible()
    await page.keyboard.press('Control+Shift+B')
    await expect(areaSelect(page)).toBeVisible()
  })
})

test.describe('Arquivo → Arquivos recentes', () => {
  const openRecent = async (page: Page) => {
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Arquivos recentes...' }).hover()
    await expect(page.getByRole('menu')).toHaveCount(2)
    return page.getByRole('menu').nth(1)
  }

  test('fica logo abaixo de Abrir, lista os recentes e abre pelo clique', async ({ app, page, workspace }) => {
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    const items = (await page.getByRole('menu').first().getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    const open = items.findIndex((t) => t.startsWith('Abrir...'))
    expect(items[open + 1]).toBe('Arquivos recentes...')
    await page.keyboard.press('Escape')

    // Sem recentes: um item desabilitado.
    let menu = await openRecent(page)
    await expect(menu.getByRole('menuitem', { name: 'Nenhum arquivo recente.' })).toHaveAttribute('data-disabled', '')
    await page.keyboard.press('Escape')

    await stubOpenDialog(app, [workspace.file('notas.txt'), workspace.file('dados.json')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { name: /dados\.json/ })).toBeVisible()
    await page.keyboard.press('Control+W')
    await page.keyboard.press('Control+W')
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toHaveCount(0)

    menu = await openRecent(page)
    await expect(menu.getByRole('menuitem', { name: /^notas\.txt/ })).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: /^dados\.json/ })).toBeVisible()
    await menu.getByRole('menuitem', { name: /^notas\.txt/ }).click()
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toBeVisible()
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')

    // "Limpar lista" esvazia o submenu.
    menu = await openRecent(page)
    await menu.getByRole('menuitem', { name: 'Limpar lista' }).click()
    menu = await openRecent(page)
    await expect(menu.getByRole('menuitem', { name: 'Nenhum arquivo recente.' })).toBeVisible()
  })

  test('mostra a quantidade definida em Preferências', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt'), workspace.file('dados.json'), workspace.file('leia-me.md')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { name: /leia-me\.md/ })).toBeVisible()
    let menu = await openRecent(page)
    await expect(menu.getByRole('menuitem', { name: /\.(txt|json|md)/ })).toHaveCount(3)
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Preferências\.\.\./ }).click()
    const dialog = page.getByRole('dialog', { name: 'Preferências' })
    await dialog.getByLabel('Número máximo de entradas').selectOption('2')
    await dialog.getByRole('button', { name: 'Fechar' }).last().click()

    menu = await openRecent(page)
    await expect(menu.getByRole('menuitem', { name: /\.(txt|json|md)/ })).toHaveCount(2)
  })
})
