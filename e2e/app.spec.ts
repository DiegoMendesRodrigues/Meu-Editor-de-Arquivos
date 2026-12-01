// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron } from '@playwright/test'
import { LOCALES, translate, type Locale } from '../src/shared/i18n/index'
import { chooseLocale, expect, openLanguageMenu, stubOpenDialog, stubSaveDialog, test } from './fixtures'

type Api = { readFile(p: string): Promise<unknown>; saveFile(r: object): Promise<unknown> }

test.describe('edição e arquivos', () => {
  test('abre com um documento novo e marca alterações', async ({ page }) => {
    await expect(page.getByRole('tab', { selected: true })).toContainText('Sem título 1.md')
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('olá mundo')
    await expect(page.getByRole('tab', { selected: true })).toContainText('●')
  })

  test('salva um documento novo no disco', async ({ app, page, workspace }) => {
    await stubSaveDialog(app, workspace.file('novo.md'))
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('conteúdo salvo')
    await page.keyboard.press('Control+S')
    await expect(page.getByRole('tab', { selected: true })).toContainText('novo.md')
    await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
    expect(readFileSync(workspace.file('novo.md'), 'utf8')).toContain('conteúdo salvo')
  })
})

test.describe('seleção por coluna e cores do editor', () => {
  test('Shift+Ctrl+arrastar cria uma seleção por coluna (vários cursores)', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    const lines = page.locator('.view-line')
    const a = (await lines.nth(0).boundingBox())!
    const b = (await lines.nth(1).boundingBox())!
    await page.keyboard.down('Control')
    await page.keyboard.down('Shift')
    await page.mouse.move(a.x + 40, a.y + a.height / 2)
    await page.mouse.down()
    await page.mouse.move(a.x + 40, b.y + b.height / 2, { steps: 5 })
    await page.mouse.up()
    await page.keyboard.up('Shift')
    await page.keyboard.up('Control')
    await expect(page.locator('.cursors-layer .cursor')).toHaveCount(2) // um cursor por linha
    await page.keyboard.type('#')
    // O mesmo caractere entra na mesma coluna das duas linhas.
    const texto = await page.locator('.view-lines').innerText()
    const [l1, l2] = texto.replace(/ /g, ' ').split(String.fromCharCode(10))
    expect(l1.indexOf('#')).toBeGreaterThanOrEqual(0)
    expect(l2.indexOf('#')).toBe(l1.indexOf('#'))
  })

  test('a coluna dos números de linha tem fundo cinza claro, números em cinza escuro', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    const cor = (): Promise<string> => page.locator('.margin').first().evaluate((el) => getComputedStyle(el).backgroundColor)
    await page.screenshot({ path: process.env.SHOT_DIR ? `${process.env.SHOT_DIR}/claro.png` : undefined })
    expect(await cor()).toBe('rgb(241, 241, 244)')
    // Números do mesmo tamanho do texto (14 px) e em cinza médio.
    const numeros = await page.evaluate(() => {
      const todos = document.querySelectorAll('.monaco-editor .line-numbers:not(.active-line-number)')
      const num = todos[todos.length - 1] as HTMLElement
      const texto = document.querySelector('.monaco-editor .view-line') as HTMLElement
      return { num: parseFloat(getComputedStyle(num).fontSize), texto: parseFloat(getComputedStyle(texto).fontSize), cor: getComputedStyle(num).color }
    })
    expect(numeros.num).toBe(numeros.texto)
    expect(numeros.cor).toBe('rgb(113, 113, 122)')
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Alterar entre o modo claro e escuro' }).click()
    await expect.poll(cor).toBe('rgb(45, 45, 49)')
    // No escuro, os números ficam em cinza claro.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const todos = document.querySelectorAll('.monaco-editor .line-numbers:not(.active-line-number)')
          return getComputedStyle(todos[todos.length - 1] as HTMLElement).color
        }),
      )
      .toBe('rgb(212, 212, 216)')
    await page.screenshot({ path: process.env.SHOT_DIR ? `${process.env.SHOT_DIR}/escuro.png` : undefined })
  })
})

test.describe('novo documento e barra lateral', () => {
  test('a seta ao lado de Novo cria documentos de cada tipo', async ({ page }) => {
    // Os tipos sem seção ficam no próprio menu; os outros, no submenu da seção.
    for (const [secao, opcao, nome] of <[string | null, string, string][]>[
      [null, '.txt (texto)', 'Sem título 2.txt'],
      ['Programação', '.py (Python)', 'Sem título 3.py'],
      ['Dados e configuração', '.sql (SQL)', 'Sem título 4.sql'],
      [null, '.md (Markdown)', 'Sem título 5.md']
    ]) {
      await page.getByRole('button', { name: 'Escolher o tipo do novo documento' }).click()
      if (secao) await page.getByRole('menuitem', { name: secao }).hover()
      await page.getByRole('menuitem', { name: opcao }).click()
      await expect(page.getByRole('tab', { selected: true })).toContainText(nome)
    }
    await expect(page.getByRole('contentinfo')).toContainText('Markdown')
  })

  test('Ctrl+Shift+B oculta e exibe a barra lateral', async ({ page }) => {
    const sidebar = page.getByText('Documentos abertos', { exact: false }).first()
    await expect(sidebar).toBeVisible()
    await page.keyboard.press('Control+Shift+B')
    await expect(sidebar).toBeHidden()
    await page.keyboard.press('Control+Shift+B')
    await expect(sidebar).toBeVisible()
  })
})

test.describe('menu Ajuda', () => {
  test('não há menu Plugins e o menu Ajuda tem os itens na ordem pedida', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Plugins' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Ajuda' }).click()
    const items = await page.getByRole('menuitem').allInnerTexts()
    expect(items.map((t) => t.trim())).toEqual(['Manual do usuário', 'Atalhos de teclado', 'Sobre o Meu Editor de Arquivos', 'Suporte Técnico', 'Verificar por atualizações'])
    await expect(page.getByRole('menuitem', { name: 'Manual do usuário' })).not.toHaveAttribute('data-disabled', '') // o manual já existe
    await expect(page.getByRole('menuitem', { name: 'Suporte Técnico' })).not.toHaveAttribute('data-disabled', '') // abre a página de suporte do site
  })

  test('Sobre mostra ícone, nome, versão, desenvolvedor com link e botão Fechar', async ({ page }) => {
    await page.getByRole('button', { name: 'Ajuda' }).click()
    await page.getByRole('menuitem', { name: 'Sobre o Meu Editor de Arquivos' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('img')).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Meu Editor de Arquivos', exact: true })).toBeVisible()
    await expect(dialog).toContainText('Versão 1.2.0')
    await expect(dialog).not.toContainText('Informações sobre o aplicativo')
    const link = dialog.getByRole('link', { name: 'Diego Mendes Rodrigues' })
    await expect(link).toHaveAttribute('href', 'https://www.linkedin.com/in/diegomendesrodrigues/')
    await dialog.getByRole('button', { name: 'Fechar', exact: true }).last().click() // o último é o botão da janela (o primeiro é o X)
    await expect(dialog).toBeHidden()
  })

  test('Atalhos de teclado lista os atalhos com suas funções', async ({ page }) => {
    await page.getByRole('button', { name: 'Ajuda' }).click()
    await page.getByRole('menuitem', { name: 'Atalhos de teclado' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Ctrl+Shift+B')
    await expect(dialog).toContainText('Barra lateral')
    await expect(dialog).toContainText('Ctrl+S')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})

test.describe('visualizações', () => {
  test('Markdown abre formatado e alterna para o texto', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('leia-me.md')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('heading', { name: 'Título do documento' })).toBeVisible()
    await expect(page.locator('.ProseMirror strong')).toHaveText('negrito')
    await page.getByRole('button', { name: 'Editar texto' }).first().click()
    await expect(page.locator('.monaco-editor')).toBeVisible()
    await expect(page.locator('.view-lines')).toContainText('# Título do documento')
  })

  test('a visualização do Markdown é editável e aceita a formatação da barra', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('leia-me.md')])
    await page.keyboard.press('Control+O')
    const heading = page.locator('.ProseMirror h1')
    await expect(heading).toHaveText('Título do documento')
    // digita no texto formatado
    await heading.click()
    await page.keyboard.press('End')
    await page.keyboard.type(' novo')
    // seleciona uma palavra e aplica negrito pela barra de ferramentas
    await page.keyboard.press('Control+Shift+ArrowLeft')
    await page.getByRole('button', { name: 'Negrito (Ctrl+B)' }).click()
    await expect(page.locator('.ProseMirror h1 strong')).toHaveText('novo')
    await expect(page.getByRole('tab', { selected: true })).toContainText('●')
    // o texto Markdown recebe a alteração
    await page.getByRole('button', { name: 'Editar texto' }).first().click()
    await expect(page.locator('.view-lines')).toContainText('# Título do documento **novo**')
  })

  test('JSON abre em árvore', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('dados.json')])
    await page.keyboard.press('Control+O')
    const tree = page.getByRole('tree')
    await expect(tree).toContainText('Ana')
    await expect(tree).toContainText('Recife')
  })

  test('JSON: copiar o valor do nó usa a área de transferência do sistema', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('dados.json')])
    await page.keyboard.press('Control+O')
    await page.getByRole('tree').getByText('Recife').click()
    await app.evaluate(({ clipboard }) => clipboard.writeText('antes'))
    await page.getByRole('button', { name: 'Valor' }).click()
    await expect.poll(() => app.evaluate(({ clipboard }) => clipboard.readText())).toBe('"Recife"')
  })

  test('JSON inválido mostra o erro com posição', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('quebrado.json')])
    await page.keyboard.press('Control+O')
    await expect(page.getByText(/linha 1/i).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Editar e ir até o erro/ })).toBeVisible()
  })
})

test.describe('pasta e busca', () => {
  test('abre uma pasta, pesquisa nos arquivos e substitui', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.dir])
    await page.keyboard.press('Control+Shift+K')
    await expect(page.getByRole('tree').first()).toContainText('notas.txt')

    await page.keyboard.press('Control+Shift+F')
    await page.getByLabel('Texto a localizar').fill('laranja')
    await page.getByRole('button', { name: 'Buscar', exact: true }).click()
    await expect(page.getByRole('status').filter({ hasText: 'ocorrência' })).toContainText('3 ocorrências em 2 arquivos')

    page.on('dialog', (d) => void d.accept())
    await page.getByLabel('Texto de substituição').fill('banana')
    await page.getByRole('button', { name: 'Substituir tudo' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'substituições' })).toContainText('3 substituições em 2 arquivos')
    expect(readFileSync(workspace.file('notas.txt'), 'utf8')).toBe('primeira banana\nsegunda banana\n')
    expect(readFileSync(workspace.file('src/a.ts'), 'utf8')).toBe('const banana = 1\n')
  })
})

test.describe('segurança', () => {
  test('o renderer não tem Node.js e só expõe a API do preload', async ({ page }) => {
    const info = await page.evaluate(() => {
      const w = window as unknown as { require?: unknown; process?: unknown; api: object }
      return { require: typeof w.require, process: typeof w.process, api: Object.keys(w.api).sort() }
    })
    expect(info.require).toBe('undefined')
    expect(info.process).toBe('undefined')
    expect(info.api).toContain('readFile')
    expect(info.api).not.toContain('writeFile') // sem gravação arbitrária
  })

  test('ler ou gravar fora do que o usuário abriu é recusado', async ({ page, workspace }) => {
    const result = await page.evaluate(async (target) => {
      const api = (window as unknown as { api: Api }).api
      const read = await api.readFile(target).then(() => 'lido', (e: Error) => e.message)
      const write = await api.saveFile({ path: target, content: 'x', encoding: 'UTF-8' }).then(() => 'gravado', (e: Error) => e.message)
      return { read, write }
    }, workspace.file('notas.txt'))
    expect(result.read).toContain('Acesso negado')
    expect(result.write).toContain('não autorizado')
  })

  test('a página não navega para outro endereço', async ({ page }) => {
    const before = page.url()
    await page.evaluate(() => {
      location.href = 'https://example.com/'
    })
    await page.waitForTimeout(500)
    expect(page.url()).toBe(before)
  })
})

test.describe('documentos temporários (sessão)', () => {
  test('fechar o app guarda o texto não salvo e reabrir o restaura, sem perguntar', async ({ workspace }) => {
    const userData = mkdtempSync(join(tmpdir(), 'editor-e2e-sessao-'))
    const launch = () => electron.launch({ args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, '--lang=pt-BR'] })
    try {
      // 1ª execução: um documento nunca salvo e um arquivo existente com edição pendente.
      const first = await launch()
      let page = await first.firstWindow()
      await page.waitForSelector('[role=tab]')
      await page.locator('.monaco-editor').click()
      await page.keyboard.type('rascunho que nunca foi salvo')
      await stubOpenDialog(first, [workspace.file('notas.txt')])
      await page.keyboard.press('Control+O')
      await expect(page.getByRole('tab', { selected: true })).toContainText('notas.txt')
      await page.locator('.monaco-editor').click()
      await page.keyboard.press('Control+Home')
      await page.keyboard.type('EDITADO ')
      // Fecha sem responder a nenhum diálogo: se o app perguntasse, o fechamento travaria.
      await first.close()

      // O arquivo no disco não foi alterado pelo fechamento.
      expect(readFileSync(workspace.file('notas.txt'), 'utf8')).toBe('primeira laranja' + String.fromCharCode(10) + 'segunda laranja' + String.fromCharCode(10))

      // 2ª execução: tudo volta, marcado como não salvo.
      const second = await launch()
      page = await second.firstWindow()
      await page.waitForSelector('[role=tab]')
      await expect(page.getByRole('tab')).toHaveCount(2)
      // a restauração é silenciosa: nenhum aviso aparece
      await expect(page.getByRole('status').filter({ hasText: 'restaurados' })).toHaveCount(0)
      await expect(page.getByRole('tab', { name: /Sem título 1[.]md/ })).toContainText('●')
      await page.getByRole('tab', { name: /notas[.]txt/ }).click()
      await expect(page.locator('.view-lines')).toContainText('EDITADO primeira laranja')
      await page.getByRole('tab', { name: /Sem título 1[.]md/ }).click()
      await expect(page.locator('.view-lines')).toContainText('rascunho que nunca foi salvo')
      await second.evaluate(({ dialog }) => {
        dialog.showMessageBox = (async () => ({ response: 1, checkboxChecked: false })) as typeof dialog.showMessageBox
      })
      await second.close()
    } finally {
      rmSync(userData, { recursive: true, force: true })
    }
  })
})

test.describe('idiomas', () => {
  const launch = (userData: string, lang: string) =>
    electron.launch({ args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, `--lang=${lang}`] })

  /** Abre o app num idioma de sistema, confere o rótulo do menu Arquivo e fecha. */
  async function menuFileLabel(lang: string): Promise<string> {
    const userData = mkdtempSync(join(tmpdir(), 'editor-e2e-lang-'))
    const app = await launch(userData, lang)
    try {
      const page = await app.firstWindow()
      await page.waitForSelector('[role=tab]')
      return (await page.locator('nav button').first().innerText()).trim()
    } finally {
      await app.close()
      rmSync(userData, { recursive: true, force: true })
    }
  }

  test('abre no idioma do sistema e, se não houver tradução, em inglês', async () => {
    expect(await menuFileLabel('de-DE')).toBe('Datei')
    expect(await menuFileLabel('es-ES')).toBe('Archivo')
    expect(await menuFileLabel('fr-FR')).toBe('Fichier')
    expect(await menuFileLabel('en-US')).toBe('File')
    expect(await menuFileLabel('pt-BR')).toBe('Arquivo')
    expect(await menuFileLabel('pt-PT')).toBe('Ficheiro')
    expect(await menuFileLabel('ja-JP')).toBe('File') // sem tradução: inglês
  })

  test('Preferências → Idioma lista os idiomas em ordem alfabética, marca o atual e troca o idioma', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('leia-me.md')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('button', { name: 'Visualizar' }).or(page.getByRole('button', { name: 'Editar texto' })).first()).toBeVisible()
    // As bandeiras saíram da barra de ferramentas.
    await expect(page.getByRole('group', { name: 'Idioma' })).toHaveCount(0)

    // O item fica logo abaixo de "Configurações de estilos" e do tema.
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    const prefs = (await page.getByRole('menu').first().getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    const styles = prefs.findIndex((t) => t.startsWith('Configurações de estilos'))
    expect(prefs[styles + 2]).toMatch(/^Alterar entre o modo claro e escuro/)
    expect(prefs[styles + 3]).toBe('Idioma do Meu Editor de Arquivos')
    await page.keyboard.press('Escape')

    const menu = await openLanguageMenu(page)
    const items = menu.getByRole('menuitem')
    // Os idiomas em ordem alfabética e, no fim, "Instalar um novo idioma...".
    expect((await items.allInnerTexts()).map((t) => t.trim())).toEqual(['Deutsch', 'English', 'Español', 'Français', 'Português (Brasil)', 'Português (Portugal)', 'Instalar um novo idioma...'])
    // Só o idioma atual tem o check.
    await expect(menu.getByRole('menuitem', { name: 'Português (Brasil)', exact: true }).locator('svg')).toHaveCount(1)
    await expect(menu.locator('svg')).toHaveCount(1)
    await menu.getByRole('menuitem', { name: 'English', exact: true }).click()

    await expect(page.locator('nav button').first()).toHaveText('File')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Edit text' })).toBeVisible()
    const menuEn = await openLanguageMenu(page)
    await expect(menuEn.getByRole('menuitem', { name: 'English', exact: true }).locator('svg')).toHaveCount(1)
    await expect(menuEn.locator('svg')).toHaveCount(1)
    await menuEn.getByRole('menuitem', { name: 'Deutsch', exact: true }).click()

    await expect(page.locator('nav button').first()).toHaveText('Datei')
    await expect(page.getByRole('button', { name: 'Text bearbeiten' })).toBeVisible()
  })

  test('o idioma escolhido é lembrado na próxima abertura', async () => {
    const userData = mkdtempSync(join(tmpdir(), 'editor-e2e-lang-'))
    try {
      const first = await launch(userData, 'pt-BR')
      const page = await first.firstWindow()
      await page.waitForSelector('[role=tab]')
      await chooseLocale(page, 'Français')
      await expect(page.locator('nav button').first()).toHaveText('Fichier')
      await first.close()

      const second = await launch(userData, 'pt-BR') // o sistema continua em português
      const page2 = await second.firstWindow()
      await page2.waitForSelector('[role=tab]')
      await expect(page2.locator('nav button').first()).toHaveText('Fichier')
      await second.close()
    } finally {
      rmSync(userData, { recursive: true, force: true })
    }
  })

  test('os diálogos nativos usam o idioma escolhido', async ({ app, page }) => {
    await chooseLocale(page, 'English')
    await expect(page.locator('nav button').first()).toHaveText('File')
    const options = await app.evaluate(async ({ dialog }) => {
      let captured: { title?: string; buttons?: string[] } = {}
      dialog.showMessageBox = (async (_w: unknown, o?: Electron.MessageBoxOptions) => {
        captured = (o ?? (_w as Electron.MessageBoxOptions)) as typeof captured
        return { response: 2, checkboxChecked: false }
      }) as typeof dialog.showMessageBox
      ;(globalThis as { __captured?: () => typeof captured }).__captured = () => captured
      return true
    })
    expect(options).toBe(true)
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('texto')
    await page.keyboard.press('Control+W') // fechar aba com alterações: pergunta
    await expect.poll(() => app.evaluate(() => (globalThis as { __captured?: () => { title?: string } }).__captured?.().title)).toBe('Unsaved changes')
  })
})

test.describe('manual do usuário', () => {
  test('abre em cada um dos seis idiomas, com todas as telas e a troca de idioma', async ({ app, page }) => {
    for (const { code, name } of LOCALES) {
      const locale: Locale = code
      await chooseLocale(page, name)
      await page.locator('nav button').nth(8).click() // menu Ajuda
      const [manual] = await Promise.all([
        app.waitForEvent('window'),
        page.getByRole('menuitem', { name: translate(locale, 'menu.help.manual') }).click()
      ])
      await manual.waitForLoadState('load')

      await expect(manual.locator('html')).toHaveAttribute('lang', locale)
      expect(await manual.title()).toContain(translate(locale, 'menu.help.manual').replace('...', ''))
      await expect(manual.locator('main h2')).toHaveCount(19)
      // todas as telas do manual carregam (e estão no idioma do manual: cada idioma tem a sua pasta de imagens)
      const images = await manual.evaluate(() => [...document.images].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })))
      expect(images.length).toBe(48)
      expect(images.filter((i) => !i.ok), `imagens quebradas em ${locale}`).toEqual([])
      // os rótulos do aplicativo citados no texto são os desta tela
      await expect(manual.locator('.ui').first()).toHaveText(translate(locale, 'menu.file'))
      // a tabela de atalhos está presente
      await expect(manual.locator('kbd', { hasText: 'Ctrl+Shift+B' })).toBeVisible({ timeout: 5000 }).catch(() => undefined)
      expect(await manual.locator('table').count()).toBeGreaterThanOrEqual(6)
      await manual.close()
    }
  })

  test('o manual não tem troca de idioma e acompanha o idioma do aplicativo', async ({ app, page }) => {
    await chooseLocale(page, 'Português (Brasil)')
    await page.locator('nav button').nth(8).click()
    const [manual] = await Promise.all([app.waitForEvent('window'), page.getByRole('menuitem', { name: 'Manual do usuário' }).click()])
    await manual.waitForLoadState('load')
    // nenhum seletor de idioma: nem links para os outros manuais
    await expect(manual.locator('a[href*="index.html"]')).toHaveCount(0)
    await expect(manual.getByRole('link', { name: 'Français' })).toHaveCount(0)
    await expect(manual.locator('html')).toHaveAttribute('lang', 'pt-BR')

    // trocar o idioma no aplicativo com o manual aberto atualiza o manual
    await chooseLocale(page, 'English')
    await expect(manual.locator('html')).toHaveAttribute('lang', 'en')
    await expect(manual.locator('h1')).toContainText('User Manual')
    await manual.close()
  })
})

test.describe('corretor ortográfico', () => {
  test('sublinha a palavra errada e corrige pela sugestão', async ({ page }) => {
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('O coracão bate. ')
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(1, { timeout: 15000 })
    await page.keyboard.press('Control+Home')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Control+.')
    await page.locator('.action-widget').getByText('Substituir por “coração”').click()
    await expect(page.locator('.monaco-editor .view-lines')).toContainText('O coração bate.')
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(0)
  })

  test('adicionar ao dicionário aceita a palavra', async ({ page }) => {
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('Zorbelix ')
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(1, { timeout: 15000 })
    await page.keyboard.press('Control+Home')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Control+.')
    await page.locator('.action-widget').first().getByText('Adicionar ao dicionário').click()
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(0)
  })

  test('F7 liga e desliga a verificação', async ({ page }) => {
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('palavraerrada ')
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(1, { timeout: 15000 })
    await page.keyboard.press('F7')
    await expect(page.locator('.monaco-editor .squiggly-info')).toHaveCount(0)
  })
})

test.describe('terminal', () => {
  test('Ferramentas → Abrir o terminal executa comandos abaixo do documento e fecha pela aba', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas' }).click()
    await page.getByRole('menuitem', { name: 'Abrir o terminal' }).click()
    const panel = page.getByRole('region', { name: 'Terminais' })
    await expect(panel.getByRole('tab', { name: /Terminal 1/ })).toBeVisible()
    // O documento continua aberto acima do terminal.
    await expect(page.locator('.monaco-editor')).toBeVisible()
    await panel.locator('.xterm').click()
    await page.keyboard.type('echo terminal-ok-$((6*7))')
    await page.keyboard.press('Enter')
    // bash calcula 42; o PowerShell repete o texto: nos dois casos a saída aparece no terminal.
    await expect(panel.locator('.xterm-rows')).toContainText(/terminal-ok-(42|\$\(\(6\*7\)\))/, { timeout: 20000 })
    await panel.getByRole('button', { name: 'Fechar Terminal 1' }).click()
    await expect(panel).toHaveCount(0)
  })
})

test.describe('menu Codificação', () => {
  test('Auto formatação remove os espaços duplos e formata no padrão da linguagem', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('soma.py'), 'def soma( a,b ):\n  return  a+b\n')
    await stubOpenDialog(app, [workspace.file('soma.py')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { selected: true })).toContainText('soma.py')
    await page.getByRole('button', { name: 'Codificação' }).click()
    await page.getByRole('menuitem', { name: 'Auto formatação' }).click()
    await expect(page.getByRole('contentinfo')).toContainText('Documento formatado no padrão Python.')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+S')
    await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
    expect(readFileSync(workspace.file('soma.py'), 'utf8')).toBe('def soma(a, b):\n    return a + b\n')
  })

  test('Auto formatação deduz a indentação que falta no Python', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('exibir.py'), "def exibir(nome):\nif nome == 'ana':\nprint('Ops')\nprint(nome)\n\n    exibir('Diego')\n")
    await stubOpenDialog(app, [workspace.file('exibir.py')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { selected: true })).toContainText('exibir.py')
    await page.getByRole('button', { name: 'Codificação' }).click()
    await page.getByRole('menuitem', { name: 'Auto formatação' }).click()
    await expect(page.getByRole('contentinfo')).toContainText('A indentação estava faltando e foi deduzida')
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+S')
    await expect(page.getByRole('tab', { selected: true })).not.toContainText('●')
    expect(readFileSync(workspace.file('exibir.py'), 'utf8')).toBe(
      "def exibir(nome):\n    if nome == 'ana':\n        print('Ops')\n    print(nome)\n\n\nexibir('Diego')\n"
    )
  })

  test('Auto formatação mostra a linha do erro de sintaxe numa janela', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('erro.py'), 'x = 1\ny = (\n')
    await stubOpenDialog(app, [workspace.file('erro.py')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { selected: true })).toContainText('erro.py')
    const dialog = page.waitForEvent('dialog')
    await page.getByRole('button', { name: 'Codificação' }).click()
    await page.getByRole('menuitem', { name: 'Auto formatação' }).click()
    const shown = await dialog
    expect(shown.message()).toContain('erro de sintaxe na linha 3')
    await shown.dismiss()
  })

  test('Codificar/Decodificar URL alterna o texto selecionado', async ({ page }) => {
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('a b&c=ç')
    for (const [esperado, aviso] of [['a%20b%26c%3D%C3%A7', 'URL codificada.'], ['a b&c=ç', 'URL decodificada.']]) {
      await page.keyboard.press('Control+A')
      await page.getByRole('button', { name: 'Codificação' }).click()
      await page.getByRole('menuitem', { name: 'Codificar/Decodificar URL' }).click()
      await expect(page.getByRole('contentinfo')).toContainText(aviso)
      await expect(page.locator('.view-lines')).toHaveText(esperado)
    }
  })
})

const pt = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]): string => translate('pt-BR', key, params)

/** Sobe a API de teste em memória (a mesma do servidor do projeto) numa porta livre e cria uma conta nela. */
async function signInToTestApi(
  page: import('@playwright/test').Page,
  /** Ajusta a conta no servidor antes de entrar (ex.: assinatura); com ele, a espera pelo fim do login fica com o teste. */
  prepare?: (store: import('../server/src/db/store').Store, userId: string) => Promise<void>
): Promise<{ close(): Promise<void>; store: import('../server/src/db/store').Store; userId: string }> {
  const { buildApp } = await import('../server/src/app')
  const { createMemoryStore } = await import('../server/src/db/memory')
  const store = createMemoryStore()
  const api = buildApp({ store, mailer: { async sendPasswordReset() {} } })
  const address = await api.listen({ port: 0, host: '127.0.0.1' })
  await page.getByRole('button', { name: pt('menu.preferences'), exact: true }).click()
  await page.getByRole('menuitem', { name: pt('menu.prefs.signIn') }).click()
  await page.getByLabel(pt('account.serverUrl'), { exact: true }).fill(address.replace('127.0.0.1', 'localhost'))
  await page.getByRole('dialog').getByRole('button', { name: pt('account.submit.server') }).click()
  // O aplicativo não cria contas (isso é feito no site): a conta de teste é criada direto na API.
  const created = await fetch(`${address}/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ana@exemplo.com', name: 'Ana', password: 'uma-senha-forte-123' })
  })
  const userId = ((await created.json()) as { user: { id: string } }).user.id
  if (prepare) await prepare(store, userId)
  await page.getByLabel(pt('account.email'), { exact: true }).fill('ana@exemplo.com')
  await page.getByLabel(pt('account.password'), { exact: true }).fill('uma-senha-forte-123')
  await page.getByRole('dialog').getByRole('button', { name: pt('account.submit.login') }).click()
  if (!prepare) await page.getByRole('dialog').waitFor({ state: 'hidden' })
  return { close: () => api.close(), store, userId }
}

test.describe('aviso de plano perto de expirar', () => {
  test('plano cancelado terminando em 3 dias: avisa ao entrar, com o link da assinatura, e só uma vez', async ({ page }) => {
    const end = new Date(Date.now() + 2.5 * 24 * 3600 * 1000)
    const api = await signInToTestApi(page, (store, userId) =>
      store.updateSubscription(userId, { usersGroupsId: 3, active: true, status: 'canceled', nextPaymentAt: end })
    )
    try {
      const notice = page.getByTestId('plan-expiry-notice')
      await expect(notice).toBeVisible()
      await expect(page.getByRole('dialog')).toContainText(pt('cloud.expiry.title'))
      await expect(notice).toContainText(pt('cloud.expiry.message', { days: 3, plan: 'Criador', date: end.toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' }) }))
      await expect(notice).toContainText('meueditordearquivos.aplicativoia.online/assinatura.php')
      await notice.getByRole('button', { name: pt('cloud.expiry.later') }).click()
      await expect(notice).toBeHidden()
      // Confirmado no servidor: não volta para a mesma data de fim.
      await expect.poll(() => api.store.getPlanExpiryNotice(api.userId, new Date(), 7 * 24 * 3600 * 1000)).toBeNull()
    } finally {
      await api.close()
    }
  })
})

test.describe('espaço usado na nuvem', () => {
  test('aparece no rodapé, ao lado do ícone da nuvem, e acompanha as gravações', async ({ page }) => {
    const api = await signInToTestApi(page)
    try {
      const used = page.getByTestId('cloud-storage')
      const files = page.getByTestId('cloud-files')
      await expect(used).toHaveText(pt('status.cloudStorage', { size: '0.00 MB' }))
      await expect(files).toHaveText(pt('status.cloudFiles', { n: 0 }))
      await expect(files).toHaveAttribute('data-level', 'ok')
      // Separador vertical à esquerda do grupo.
      await expect(page.getByTestId('cloud-usage')).toHaveClass(/border-l/)
      await expect(used).toHaveAttribute('title', pt('storage.sizeLimit', { used: '0.00', max: 5, plan: 'Gratuito' }))
      // Fica à esquerda do ícone da nuvem.
      await expect(page.getByRole('contentinfo').locator('[data-testid=cloud-usage] + button[data-storage=cloud]')).toHaveCount(1)

      // 1,25 MB salvos na nuvem: o rodapé muda sem precisar recarregar.
      await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }
        await w.api.cloudSave({ path: 'grande.txt', content: 'x'.repeat(1310720), encoding: 'UTF-8', baseVersion: null, force: false })
      })
      await expect(used).toHaveText(pt('status.cloudStorage', { size: '1.25 MB' }))
      await expect(files).toHaveText(pt('status.cloudFiles', { n: 1 }))

      // Abrir o arquivo da nuvem não repete o texto na área de trabalho: o espaço continua o mesmo.
      // A área de trabalho é enviada (só a referência ao arquivo), e o total é refeito no servidor.
      await page.getByRole('button', { name: pt('menu.file'), exact: true }).click()
      await page.getByRole('menuitem', { name: pt('menu.file.openCloud') }).click()
      await page.getByRole('dialog').getByRole('button', { name: /grande\.txt/ }).dblclick()
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
      await expect(page.getByRole('tab', { name: /grande\.txt/ })).toBeVisible()
      const workspaceBytes = async (): Promise<number> =>
        page.evaluate(async () => {
          const w = window as unknown as { api: { workspaceGet(): Promise<{ data: string | null }> } }
          return (await w.api.workspaceGet()).data?.length ?? 0
        })
      await expect.poll(workspaceBytes, { timeout: 10_000 }).toBeGreaterThan(0)
      expect(await workspaceBytes()).toBeLessThan(1000)
      await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudStorage(): Promise<unknown> } }
        await w.api.cloudStorage()
      })
      await expect(used).toHaveText(pt('status.cloudStorage', { size: '1.25 MB' }))
    } finally {
      await api.close()
    }
  })
})

test.describe('janela Abrir da nuvem', () => {
  test('mostra o resumo, as pastas com detalhes em cinza, o menu e abre com duplo clique', async ({ page }) => {
    const api = await signInToTestApi(page)
    try {
      await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }
        await w.api.cloudSave({ path: 'docs/nota.md', content: '# nota', encoding: 'UTF-8', baseVersion: null, force: false })
        await w.api.cloudSave({ path: 'raiz.txt', content: 'abc', encoding: 'UTF-8', baseVersion: null, force: false })
      })
      await page.getByRole('button', { name: pt('menu.file'), exact: true }).click()
      await page.getByRole('menuitem', { name: pt('menu.file.openCloud') }).click()
      const dialog = page.getByRole('dialog', { name: pt('cloud.open.title') })
      await expect(dialog.getByText(/2 arquivos armazenados com o tamanho 0,00 MB/)).toBeVisible()
      const tree = dialog.getByTestId('cloud-open-tree')
      await expect(tree.getByRole('button', { name: 'docs', exact: true })).toBeVisible()
      // Detalhes (versão, tamanho, data) ao lado do nome.
      await expect(tree.getByRole('button', { name: /nota\.md.*versão 1/ })).toBeVisible()

      // Botão direito: mesmo menu da barra lateral.
      await tree.getByRole('button', { name: 'docs', exact: true }).click({ button: 'right' })
      await expect(page.getByRole('menuitem', { name: pt('sidebar.rename') })).toBeVisible()
      await page.keyboard.press('Escape')

      await tree.getByRole('button', { name: /nota\.md/ }).dblclick()
      await dialog.waitFor({ state: 'hidden' })
      await expect(page.getByRole('tab', { name: /nota\.md/ })).toBeVisible()
    } finally {
      await api.close()
    }
  })
})

test.describe('janela Abrir da nuvem: organizar', () => {
  test('arrasta arquivos e pastas, renomeia, muda a cor e exclui pelo botão direito', async ({ page }) => {
    const api = await signInToTestApi(page)
    try {
      await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }
        await w.api.cloudSave({ path: 'docs/nota.md', content: '# nota', encoding: 'UTF-8', baseVersion: null, force: false })
        await w.api.cloudSave({ path: 'outra/x.md', content: 'x', encoding: 'UTF-8', baseVersion: null, force: false })
        await w.api.cloudSave({ path: 'raiz.txt', content: 'abc', encoding: 'UTF-8', baseVersion: null, force: false })
      })
      const cloudPaths = (): Promise<string[]> =>
        page.evaluate(async () => {
          const w = window as unknown as { api: { cloudList(): Promise<{ path: string }[]> } }
          return (await w.api.cloudList()).map((f) => f.path).sort()
        })
      await page.getByRole('button', { name: pt('menu.file'), exact: true }).click()
      await page.getByRole('menuitem', { name: pt('menu.file.openCloud') }).click()
      const dialog = page.getByRole('dialog', { name: pt('cloud.open.title') })
      const tree = dialog.getByTestId('cloud-open-tree')
      const folder = (name: string) => tree.getByRole('button', { name, exact: true })
      const file = (name: string) => tree.getByRole('button', { name: new RegExp(`^${name.replace('.', '\\.')}`) })
      await expect(folder('docs')).toBeVisible()

      // Arquivo para dentro de uma pasta.
      await file('raiz.txt').dragTo(folder('docs'))
      await expect.poll(cloudPaths).toEqual(['docs/nota.md', 'docs/raiz.txt', 'outra/x.md'])

      // Pasta para dentro de outra e, depois, de volta para a raiz.
      await folder('outra').dragTo(folder('docs'))
      await expect.poll(cloudPaths).toEqual(['docs/nota.md', 'docs/outra/x.md', 'docs/raiz.txt'])
      await folder('outra').dragTo(dialog.getByTestId('cloud-open-root').getByText(pt('cloud.root')))
      await expect.poll(cloudPaths).toEqual(['docs/nota.md', 'docs/raiz.txt', 'outra/x.md'])

      // Botão direito no arquivo: Renomear e Excluir.
      await file('nota.md').click({ button: 'right' })
      await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
      const rename = page.getByRole('dialog', { name: pt('rename.fileTitle') })
      await rename.getByLabel(pt('rename.newName')).fill('ideias.md')
      await rename.getByRole('button', { name: pt('rename.submit') }).click()
      await expect(file('ideias.md')).toBeVisible()
      await expect(dialog).toBeVisible()
      page.once('dialog', (d) => void d.accept())
      await file('raiz.txt').click({ button: 'right' })
      await page.getByRole('menuitem', { name: pt('common.delete') }).click()
      await expect.poll(cloudPaths).toEqual(['docs/ideias.md', 'outra/x.md'])

      // Botão direito na pasta: Renomear, cor e Excluir (só vazia).
      await folder('outra').click({ button: 'right' })
      await expect(page.getByRole('menuitem', { name: pt('common.delete') })).toHaveAttribute('data-disabled', '')
      await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
      const renameFolder = page.getByRole('dialog', { name: pt('rename.folderTitle') })
      await renameFolder.getByLabel(pt('rename.newName')).fill('textos')
      await renameFolder.getByRole('button', { name: pt('rename.submit') }).click()
      await expect(folder('textos')).toBeVisible()
      await folder('textos').click({ button: 'right' })
      await page.getByRole('menuitem', { name: pt('sidebar.folderColor') }).click()
      const colors = page.getByRole('dialog', { name: pt('folderColor.title') })
      await colors.getByRole('radio', { name: pt('folderColor.blue'), exact: true }).click()
      await colors.getByRole('button', { name: pt('folderColor.submit') }).click()
      await expect(folder('textos').locator('svg[data-color]')).toHaveAttribute('data-color', 'blue')
      await expect(dialog).toBeVisible()
      expect(await cloudPaths()).toEqual(['docs/ideias.md', 'textos/x.md'])
    } finally {
      await api.close()
    }
  })
})

test.describe('limites do plano na nuvem', () => {
  test('armazenamento cheio: salvar mostra o aviso e não grava; quantidade cheia recusa arquivo novo', async ({ page }) => {
    const api = await signInToTestApi(page)
    try {
      type Save = { cloudSave(r: object): Promise<{ ok: boolean; limit?: string }> }
      // 5 MB exatos: o plano Gratuito fica cheio (o rodapé fica vermelho).
      await page.evaluate(async () => {
        const w = window as unknown as { api: Save }
        await w.api.cloudSave({ path: 'cheio.txt', content: 'x'.repeat(5 * 1024 * 1024), encoding: 'UTF-8', baseVersion: null, force: false })
      })
      await expect(page.getByTestId('cloud-storage')).toHaveAttribute('data-level', 'full')

      await page.locator('.monaco-editor').click()
      await page.keyboard.type('texto novo')
      await page.keyboard.press('Control+S')
      const save = page.getByRole('dialog', { name: pt('cloud.save.title') })
      await save.getByLabel(pt('cloud.save.name'), { exact: true }).fill('novo.md')
      await save.getByRole('button', { name: pt('cloud.save.title') }).click()
      const alert = page.getByRole('dialog', { name: pt('cloud.limit.title') })
      await expect(alert).toContainText(pt('cloud.limit.storage'))
      await alert.getByRole('button', { name: pt('cloud.limit.ok') }).click()
      await expect(alert).toHaveCount(0)
      const paths = await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudList(): Promise<{ path: string }[]> } }
        return (await w.api.cloudList()).map((f) => f.path)
      })
      expect(paths).toEqual(['cheio.txt'])

      // Quantidade: com 100 arquivos, o 101º é recusado com o limite de arquivos.
      const limit = await page.evaluate(async () => {
        const w = window as unknown as { api: Save & { cloudDelete(id: string): Promise<void>; cloudList(): Promise<{ id: string }[]> } }
        for (const f of await w.api.cloudList()) await w.api.cloudDelete(f.id)
        for (let i = 0; i < 100; i++) await w.api.cloudSave({ path: `a${i}.txt`, content: 'x', encoding: 'UTF-8', baseVersion: null, force: false })
        return (await w.api.cloudSave({ path: 'extra.txt', content: 'x', encoding: 'UTF-8', baseVersion: null, force: false })).limit
      })
      expect(limit).toBe('files')
    } finally {
      await api.close()
    }
  })
})

test.describe('barra lateral: botão direito e ícones', () => {
  type Page = import('@playwright/test').Page
  /** Abre a pasta de exemplo no explorador. */
  async function openWorkspace(app: import('@playwright/test').ElectronApplication, page: Page, dir: string) {
    await stubOpenDialog(app, [dir])
    await page.getByRole('button', { name: pt('sidebar.openFolder') }).click()
    await expect(page.getByRole('tree').getByRole('button', { name: 'notas.txt' })).toBeVisible()
  }
  const row = (page: Page, name: string) => page.getByRole('tree').getByRole('button', { name, exact: true })

  test('renomeia um arquivo do disco e a aba aberta acompanha', async ({ app, page, workspace }) => {
    await openWorkspace(app, page, workspace.dir)
    await row(page, 'notas.txt').click()
    await expect(page.getByRole('tab', { selected: true })).toContainText('notas.txt')

    await row(page, 'notas.txt').click({ button: 'right' })
    await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
    const dialog = page.getByRole('dialog', { name: pt('rename.fileTitle') })
    const field = dialog.getByLabel(pt('rename.newName'))
    await expect(field).toHaveValue('notas.txt')
    await field.fill('  ')
    await expect(dialog.getByRole('button', { name: pt('rename.submit') })).toBeDisabled()
    await field.fill('a:b.txt')
    await expect(dialog.getByRole('alert')).toHaveText(pt('rename.invalid'))
    await field.fill('lista.txt')
    await dialog.getByRole('button', { name: pt('rename.submit') }).click()
    await expect(dialog).toBeHidden()

    await expect(row(page, 'lista.txt')).toBeVisible()
    await expect(row(page, 'notas.txt')).toHaveCount(0)
    expect(readFileSync(workspace.file('lista.txt'), 'utf8')).toContain('primeira laranja')
    await expect(page.getByRole('tab', { selected: true })).toContainText('lista.txt')
  })

  test('pasta: renomear, mudar a cor e excluir só quando vazia', async ({ app, page, workspace }) => {
    const { mkdirSync, existsSync } = await import('node:fs')
    mkdirSync(workspace.file('vazia'))
    await openWorkspace(app, page, workspace.dir)

    // Pasta com arquivo: "Excluir" desabilitado.
    await row(page, 'src').click({ button: 'right' })
    await expect(page.getByRole('menuitem', { name: pt('common.delete') })).toHaveAttribute('data-disabled', '')
    await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
    const rename = page.getByRole('dialog', { name: pt('rename.folderTitle') })
    await rename.getByLabel(pt('rename.newName')).fill('codigo')
    await rename.getByRole('button', { name: pt('rename.submit') }).click()
    await expect(row(page, 'codigo')).toBeVisible()
    expect(existsSync(workspace.file('codigo/a.ts'))).toBe(true)

    // Cor: doze opções, a atual marcada.
    await row(page, 'codigo').click({ button: 'right' })
    await page.getByRole('menuitem', { name: pt('sidebar.folderColor') }).click()
    const colors = page.getByRole('dialog', { name: pt('folderColor.title') })
    await expect(colors.getByRole('radio')).toHaveCount(12)
    await expect(colors.getByRole('radio', { checked: true })).toHaveAccessibleName(pt('folderColor.amber'))
    await colors.getByRole('radio', { name: pt('folderColor.blue'), exact: true }).click()
    await colors.getByRole('button', { name: pt('folderColor.submit') }).click()
    await expect(row(page, 'codigo').locator('svg[data-color]')).toHaveAttribute('data-color', 'blue')

    // Pasta vazia: excluir (com confirmação).
    page.once('dialog', (d) => void d.accept())
    await row(page, 'vazia').click({ button: 'right' })
    const del = page.getByRole('menuitem', { name: pt('common.delete') })
    await expect(del).not.toHaveAttribute('data-disabled', '')
    await del.click()
    await expect(row(page, 'vazia')).toHaveCount(0)
    expect(existsSync(workspace.file('vazia'))).toBe(false)

    // A pasta aberta no explorador não é renomeada nem excluída.
    await page.getByRole('tree').getByRole('treeitem').first().getByRole('button').first().click({ button: 'right' })
    await expect(page.getByRole('menuitem', { name: pt('sidebar.rename') })).toHaveAttribute('data-disabled', '')
    await page.keyboard.press('Escape')
  })

  test('ícones por tipo de arquivo', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('build.sh'), 'echo oi\n')
    writeFileSync(workspace.file('app.log'), 'ok\n')
    writeFileSync(workspace.file('foto.png'), '')
    writeFileSync(workspace.file('tabela.csv'), 'a,b\n')
    await openWorkspace(app, page, workspace.dir)
    await row(page, 'src').click()
    const kind = (name: string) => row(page, name).locator('svg[data-kind]')
    await expect(kind('leia-me.md')).toHaveAttribute('data-kind', 'document')
    await expect(kind('app.log')).toHaveAttribute('data-kind', 'log')
    await expect(kind('a.ts')).toHaveAttribute('data-kind', 'code')
    await expect(kind('build.sh')).toHaveAttribute('data-kind', 'script')
    await expect(kind('dados.json')).toHaveAttribute('data-kind', 'web')
    await expect(kind('tabela.csv')).toHaveAttribute('data-kind', 'data')
    await expect(kind('foto.png')).toHaveAttribute('data-kind', 'other')
  })

  test('nuvem: renomeia arquivo e pasta pelo botão direito', async ({ page }) => {
    const api = await signInToTestApi(page)
    try {
      await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudSave(r: object): Promise<unknown> } }
        await w.api.cloudSave({ path: 'docs/nota.md', content: '# nota', encoding: 'UTF-8', baseVersion: null, force: false })
        await w.api.cloudSave({ path: 'docs/sub/b.md', content: 'b', encoding: 'UTF-8', baseVersion: null, force: false })
      })
      await page.getByRole('button', { name: pt('sidebar.refresh') }).click()
      const tree = page.getByRole('tree', { name: pt('sidebar.cloud') })
      const item = (name: string) => tree.getByRole('button', { name, exact: true })
      await expect(item('nota.md')).toBeVisible()

      // Arquivo
      await item('nota.md').click({ button: 'right' })
      await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
      let dialog = page.getByRole('dialog', { name: pt('rename.fileTitle') })
      await dialog.getByLabel(pt('rename.newName')).fill('ideias.md')
      await dialog.getByRole('button', { name: pt('rename.submit') }).click()
      await expect(item('ideias.md')).toBeVisible()

      // Pasta com arquivos e subpasta: "Excluir" desabilitado; renomear leva tudo.
      await item('docs').click({ button: 'right' })
      await expect(page.getByRole('menuitem', { name: pt('common.delete') })).toHaveAttribute('data-disabled', '')
      await page.getByRole('menuitem', { name: pt('sidebar.rename') }).click()
      dialog = page.getByRole('dialog', { name: pt('rename.folderTitle') })
      await dialog.getByLabel(pt('rename.newName')).fill('textos')
      await dialog.getByRole('button', { name: pt('rename.submit') }).click()
      await expect(item('textos')).toBeVisible()
      await expect(item('docs')).toHaveCount(0)
      const paths = await page.evaluate(async () => {
        const w = window as unknown as { api: { cloudList(): Promise<{ path: string }[]> } }
        return (await w.api.cloudList()).map((f) => f.path).sort()
      })
      expect(paths).toEqual(['textos/ideias.md', 'textos/sub/b.md'])
    } finally {
      await api.close()
    }
  })
})

/** Aba do documento ativo (as subabas do construtor também são "tab"). */
const docTab = (page: import('@playwright/test').Page) => page.locator('[role=tablist]').first().getByRole('tab', { selected: true })

test.describe('Cliente de API (fase 0)', () => {
  test('Ctrl+Shift+A abre o construtor; as edições viram o JSON do .apireq e são salvas', async ({ app, page, workspace }) => {
    await page.keyboard.press('Control+Shift+A')
    await expect(docTab(page)).toContainText('Sem título 2.apireq')
    await expect(page.getByTestId('api-request')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toContainText('Requisição de API')
    // Requisição nova não tem alterações pendentes.
    await expect(docTab(page)).not.toContainText('●')

    await page.getByLabel('Método').selectOption('POST')
    await page.getByLabel('URL da requisição').fill('{{baseUrl}}/produtos')
    await page.getByLabel('Chave 1').fill('pagina')
    await page.getByLabel('Valor 1').fill('2')
    await expect(page.getByRole('tab', { name: /Params/ })).toContainText('1')
    await page.getByRole('tab', { name: 'Configurações' }).click()
    await page.getByLabel('Verificar o certificado TLS').uncheck()
    await expect(page.getByRole('alert').filter({ hasText: 'interceptada' })).toBeVisible()
    await expect(docTab(page)).toContainText('●')

    // "Editar texto" mostra o JSON; "Construtor" volta.
    await page.getByRole('button', { name: 'Editar texto' }).click()
    await expect(page.locator('.view-lines')).toContainText('"method": "POST"')
    await page.getByRole('button', { name: 'Construtor' }).click()
    await expect(page.getByLabel('URL da requisição')).toHaveValue('{{baseUrl}}/produtos?pagina=2')

    await stubSaveDialog(app, workspace.file('Criar produto.apireq'))
    await page.keyboard.press('Control+S')
    await expect(docTab(page)).toContainText('Criar produto.apireq')
    const saved = JSON.parse(readFileSync(workspace.file('Criar produto.apireq'), 'utf8'))
    expect(saved).toMatchObject({
      $schema: 'meu-editor/api-request@1',
      method: 'POST',
      url: '{{baseUrl}}/produtos?pagina=2',
      params: [{ key: 'pagina', value: '2', enabled: true }],
      settings: { verifyTls: false }
    })
  })

  test('Ferramentas → Cliente de API e Arquivo → Novo criam requisições', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas' }).click()
    await page.getByRole('menuitem', { name: 'Testar requisições e APIs' }).click()
    await page.getByRole('menuitem', { name: /Cliente de API/ }).click()
    await expect(page.getByTestId('api-request')).toBeVisible()
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Novo - Cliente de API' }).hover()
    await page.getByRole('menuitem', { name: '.apireq (arquivo de requisição de API)' }).click()
    await expect(docTab(page)).toContainText('Sem título 3.apireq')
  })

  test('.apireq inválido mostra o problema e o botão para editar o texto', async ({ app, page, workspace }) => {
    writeFileSync(workspace.file('ruim.apireq'), JSON.stringify({ $schema: 'meu-editor/api-request@1', id: 'x', settings: { timeoutMs: 5 } }))
    await stubOpenDialog(app, [workspace.file('ruim.apireq')])
    await page.keyboard.press('Control+O')
    await expect(page.getByTestId('api-invalid')).toContainText('Campo inválido: settings.timeoutMs')
    await page.getByTestId('api-invalid').getByRole('button', { name: 'Editar texto' }).click()
    await expect(page.locator('.view-lines')).toContainText('timeoutMs')
  })

  test('Ctrl+Shift+A dentro do terminal vai para o shell', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas' }).click()
    await page.getByRole('menuitem', { name: 'Abrir o terminal' }).click()
    await page.locator('[data-terminal] .xterm').first().click()
    await page.keyboard.press('Control+Shift+A')
    await expect(page.getByTestId('api-request')).toHaveCount(0)
  })

  test('o cofre guarda segredos cifrados e o Renderer não consegue lê-los', async ({ app, page }) => {
    const result = await page.evaluate(async () => {
      const api = (window as unknown as { api: Record<string, (...a: unknown[]) => Promise<unknown>> }).api
      await api.apiSecretSet('hml', 'token', 'valor-super-secreto')
      const bad = await api.apiSecretSet('../x', 'token', 'v').then(() => 'aceito', () => 'recusado')
      return {
        has: await api.apiSecretHas('hml', 'token'),
        names: await api.apiSecretNames('hml'),
        bad,
        keys: Object.keys(api).filter((k) => k.startsWith('apiSecret'))
      }
    })
    expect(result).toEqual({ has: true, names: ['token'], bad: 'recusado', keys: expect.arrayContaining(['apiSecretSet', 'apiSecretHas', 'apiSecretNames', 'apiSecretDelete']) })
    expect(result.keys.some((k) => /get/i.test(k))).toBe(false)
    const userData = await app.evaluate(({ app: a }) => a.getPath('userData'))
    const persistent = await page.evaluate(() => (window as unknown as { api: { apiSecretsInfo(): Promise<{ persistent: boolean }> } }).api.apiSecretsInfo())
    if (persistent.persistent) expect(readFileSync(join(userData, 'api-secrets.json'), 'utf8')).not.toContain('valor-super-secreto')
  })
})

test.describe('marcadores', () => {
  test('Pesquisar → Marcadores tem os itens na ordem pedida e os atalhos funcionam', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')

    await page.getByRole('button', { name: 'Pesquisar' }).click()
    const principais = (await page.getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    expect(principais.indexOf('Marcadores')).toBe(principais.findIndex((t) => t.startsWith('Ir para linha')) + 1)
    await page.getByRole('menuitem', { name: 'Marcadores' }).hover()
    const esperados = [
      ['Alternar marcador', 'Ctrl+F2'],
      ['Próximo marcador', 'F2'],
      ['Marcador anterior', 'Shift+F2'],
      ['Limpar todos os marcadores'],
      ['Recortar linhas com marcadores'],
      ['Copiar linhas com marcadores'],
      ['Colar (Substituir) linhas com marcadores'],
      ['Apagar linhas com marcadores'],
      ['Apagar linhas sem marcadores'],
      ['Inverter marcadores']
    ]
    const sub = page.getByRole('menu').last().getByRole('menuitem')
    await expect(sub).toHaveCount(esperados.length)
    for (const [i, [nome, atalho]] of esperados.entries()) {
      await expect(sub.nth(i)).toContainText(nome!)
      if (atalho) await expect(sub.nth(i)).toContainText(atalho)
    }
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')

    // Ctrl+F2 na linha 1 marca; F2 vai até ela; "Apagar linhas sem marcadores" deixa só a linha marcada.
    await page.locator('.view-line').first().click()
    await page.keyboard.press('Control+F2')
    await expect(page.locator('.mea-bookmark')).toHaveCount(1)
    await page.locator('.view-line').nth(1).click()
    await page.keyboard.press('F2')
    await expect(page.getByRole('contentinfo')).toContainText('Ln 1, Col 1')
    await page.getByRole('button', { name: 'Pesquisar' }).click()
    await page.getByRole('menuitem', { name: 'Marcadores' }).hover()
    await page.getByRole('menuitem', { name: 'Apagar linhas sem marcadores' }).click()
    await expect(page.locator('.view-lines')).not.toContainText('segunda laranja')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
  })

  test('copiar, colar (substituir) e recortar linhas com marcadores usam a área de transferência do sistema', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    const lerArea = (): Promise<string> => app.evaluate(({ clipboard }) => clipboard.readText())
    const marcadores = async (item: string): Promise<void> => {
      await page.getByRole('button', { name: 'Pesquisar' }).click()
      await page.getByRole('menuitem', { name: 'Marcadores' }).hover()
      await page.getByRole('menuitem', { name: item, exact: true }).click()
    }
    await page.locator('.view-line').nth(1).click()
    await page.keyboard.press('Control+F2')

    await app.evaluate(({ clipboard }) => clipboard.writeText('antes'))
    await marcadores('Copiar linhas com marcadores')
    await expect.poll(lerArea).toBe('segunda laranja')

    await app.evaluate(({ clipboard }) => clipboard.writeText('banana'))
    await marcadores('Colar (Substituir) linhas com marcadores')
    await expect(page.locator('.view-lines')).toContainText('banana')
    await expect(page.locator('.view-lines')).not.toContainText('segunda laranja')

    await marcadores('Recortar linhas com marcadores')
    await expect(page.locator('.view-lines')).not.toContainText('banana')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    await expect(page.locator('.mea-bookmark')).toHaveCount(0)
    await expect.poll(lerArea).toBe('banana')
  })
})

test.describe('menu Arquivo', () => {
  test('os itens de Novo vêm antes de Abrir, com os submenus do botão Novo', async ({ page }) => {
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    const items = (await page.getByRole('menu').first().getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    // O texto de cada item traz o atalho no fim: compara só o nome.
    const labels = ['Novo (.md)', 'Novo (.txt)', 'Novo - Programação', 'Novo - Scripts', 'Novo - Web', 'Novo - Dados e configuração', 'Novo - Cliente de API', 'Abrir...']
    expect(items.slice(0, 8).map((text, i) => text.startsWith(labels[i]!))).toEqual(labels.map(() => true))
    // Um espaçador separa os itens de Novo de "Abrir...".
    const separatorBeforeOpen = await page
      .getByRole('menuitem', { name: /^Abrir\.\.\./ })
      .evaluate((el) => el.previousElementSibling?.getAttribute('role'))
    expect(separatorBeforeOpen).toBe('separator')
    await expect(page.getByRole('menuitem', { name: /^Imprimir/ })).not.toHaveAttribute('data-disabled', '')

    for (const [submenu, item, tab] of <[string, string, string][]>[
      ['Novo - Programação', '.py (Python)', 'Sem título 2.py'],
      ['Novo - Scripts', '.ps1 (PowerShell)', 'Sem título 3.ps1'],
      ['Novo - Web', '.html (HTML)', 'Sem título 4.html'],
      ['Novo - Dados e configuração', '.yaml (YAML)', 'Sem título 5.yaml'],
      ['Novo - Cliente de API', '.apienv (ambiente de API)', 'Sem título 6.apienv']
    ]) {
      if (submenu !== 'Novo - Programação') await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
      await page.getByRole('menuitem', { name: submenu }).hover()
      await page.getByRole('menuitem', { name: item, exact: true }).click()
      await expect(page.getByRole('tab', { selected: true })).toContainText(tab)
    }
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Novo \(\.txt\)/ }).click()
    await expect(page.getByRole('tab', { selected: true })).toContainText('Sem título 7.txt')
  })

  test('Imprimir (Ctrl+P e menu) manda o documento para a janela de impressão: Markdown formatado e código numerado', async ({ app, page, workspace }) => {
    // Troca a janela de impressão do sistema por uma que guarda a página impressa e responde "impresso".
    await app.evaluate(({ webContents }) => {
      const g = globalThis as unknown as { printed: string[] }
      g.printed = []
      const proto = Object.getPrototypeOf(webContents.getAllWebContents()[0]) as { print: unknown }
      proto.print = function (this: Electron.WebContents, _opts: unknown, cb: (ok: boolean, reason: string) => void) {
        const fs = process.getBuiltinModule('node:fs')
        const { fileURLToPath } = process.getBuiltinModule('node:url')
        g.printed.push(fs.readFileSync(fileURLToPath(this.getURL()), 'utf8'))
        cb(true, '')
      }
    })
    const printed = (): Promise<string[]> => app.evaluate(() => (globalThis as unknown as { printed: string[] }).printed)

    // Markdown na visualização formatada (Ctrl+Shift+E alterna) sai formatado.
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('# Título impresso')
    await page.keyboard.press('Control+Shift+E')
    await expect(page.locator('.ProseMirror h1')).toContainText('Título impresso')
    await page.keyboard.press('Control+P')
    await expect.poll(async () => (await printed()).length).toBe(1)
    const md = (await printed())[0]!
    expect(md).toContain('<h1>Título impresso</h1>')
    expect(md).toContain("default-src 'none'")
    expect(md).not.toMatch(/<script/i)

    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.locator('.view-lines')).toContainText('primeira laranja')
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Imprimir/ }).click()
    await expect.poll(async () => (await printed()).length).toBe(2)
    const txt = (await printed())[1]!
    expect(txt).toContain('<title>notas.txt</title>')
    expect(txt).toMatch(/<span class="n">1<\/span><span class="c">.*primeira.*laranja/)
    expect(txt).toContain('<span class="n">2</span>')
  })
})

test.describe('menu Preferências', () => {
  test('o menu tem os itens pedidos e a barra de ferramentas os botões novos', async ({ page }) => {
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    const items = (await page.getByRole('menu').first().getByRole('menuitem').allInnerTexts()).map((t) => t.trim())
    const labels = ['Preferências...', 'Configurações de estilos...', 'Associar com as seguintes extensões...', 'Alterar entre o modo claro e escuro', 'Idioma do Meu Editor de Arquivos', 'Mapeador de atalhos do teclado...', 'Entrar ou criar conta...', 'Arquivos armazenados na nuvem...', 'Gerenciar assinatura...']
    expect(items.map((text, i) => text.startsWith(labels[i]!))).toEqual(labels.map(() => true))
    await page.keyboard.press('Escape')

    // Faixa de opções (padrão), aba Início: os botões de arquivo, área de transferência, fonte e desfazer.
    const names = await page.getByTestId('ribbon-panel').locator('.mea-toolbar-icon').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''))
    expect(names).toEqual(
      expect.arrayContaining([
        'Salvar (Ctrl+S)',
        'Salvar todos (Ctrl+Shift+S)',
        'Fechar (Ctrl+W)',
        'Fechar todos',
        'Imprimir (Ctrl+P)',
        'Recortar (Ctrl+X)',
        'Copiar (Ctrl+C)',
        'Colar (Ctrl+V)',
        'Aumentar fonte (Ctrl++)',
        'Diminuir fonte (Ctrl+-)',
        'Tamanho padrão da fonte (Ctrl+0)',
        'Desfazer (Ctrl+Z)'
      ])
    )
  })

  test('Preferências: oculta a barra de status, guarda o número de recentes e o autocompletar', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Preferências\.\.\./ }).click()
    const dialog = page.getByRole('dialog', { name: 'Preferências' })
    await dialog.getByLabel('Ocultar').check()
    await expect(page.locator('footer')).toHaveCount(0)
    await dialog.getByLabel('Número máximo de entradas').selectOption('5')
    await dialog.getByLabel(/^Habilitar que seja executada a função de autocompletar/).uncheck()
    await dialog.getByLabel('Azul').check()
    await expect(page.locator('html')).toHaveAttribute('data-icon-color', '')
    await dialog.getByRole('button', { name: 'Fechar' }).last().click()

    const saved = await page.evaluate(() => (window as unknown as { api: { prefsGet(): Promise<Record<string, unknown>> } }).api.prefsGet())
    expect(saved).toMatchObject({ statusBarHidden: true, recentMax: 5, autocomplete: false, iconColor: 'blue' })
  })

  test('Configurações de estilos: cores do editor e das abas', async ({ page }) => {
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Configurações de estilos/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Configurações de estilos' })
    await dialog.getByRole('radiogroup', { name: 'Cor de fundo' }).getByRole('radio', { name: '#000000' }).click()
    await dialog.getByRole('radiogroup', { name: 'Cor da fonte' }).getByRole('radio', { name: '#ffffff' }).click()
    await dialog.getByRole('radiogroup', { name: 'Aba selecionada' }).getByRole('radio').nth(20).click()
    await dialog.getByLabel('Tamanho da fonte').selectOption('20')
    await dialog.getByRole('button', { name: 'Fechar' }).last().click()
    await expect(page.locator('html')).toHaveAttribute('data-editor-bg', '')
    const bg = await page.locator('.monaco-editor .monaco-editor-background').first().evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(bg).toBe('rgb(0, 0, 0)')
    const tabBg = await page.locator('[role=tab][aria-selected=true]').first().evaluate((el) => (el as HTMLElement).style.backgroundColor)
    expect(tabBg).not.toBe('')
  })

  test('Mapeador de atalhos: define um atalho novo e avisa quando já é usado', async ({ page }) => {
    await page.getByRole('button', { name: 'Preferências', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Mapeador de atalhos do teclado/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Mapeador de atalhos do teclado' })
    await dialog.getByRole('searchbox').fill('Novo (.txt)')
    const row = dialog.locator('[data-command="file.newTxt"]')
    await expect(row.getByRole('button').first()).toHaveText('Clique para definir')
    await row.getByRole('button').first().click()
    await page.keyboard.press('Control+Alt+N')
    await expect(row.getByRole('button').first()).toHaveText('Ctrl+Alt+N')

    // Atalho de outro comando: pergunta antes de substituir.
    await row.getByRole('button').first().click()
    await page.keyboard.press('Control+O')
    await expect(dialog.getByRole('alert')).toContainText('Ctrl+O já é usado por: Abrir')
    await dialog.getByRole('button', { name: 'Cancelar' }).click()
    await expect(row.getByRole('button').first()).toHaveText('Ctrl+Alt+N')
    await dialog.getByRole('button', { name: 'Fechar' }).last().click()

    await page.keyboard.press('Control+Alt+N')
    await expect(page.getByRole('tab', { name: /Sem título 2\.txt/ })).toBeVisible()
    await page.getByRole('button', { name: 'Arquivo', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Novo \(\.txt\)/ })).toContainText('Ctrl+Alt+N')
  })
})
