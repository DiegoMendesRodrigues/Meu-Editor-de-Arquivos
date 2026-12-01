// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron, expect, test as base, type ElectronApplication, type Locator, type Page } from '@playwright/test'
import { LOCALES, translate } from '../src/shared/i18n/index'

interface Workspace {
  /** Pasta temporária com arquivos de exemplo. */
  dir: string
  file(rel: string): string
}

interface Fixtures {
  /** Variáveis de ambiente extras para o app (ex.: a CA de teste da Transferência de Arquivos). */
  appEnv: Record<string, string>
  /** Argumentos extras da linha de comando; `{workspace}` vira a pasta de exemplo. */
  appArgs: string[]
  workspace: Workspace
  app: ElectronApplication
  page: Page
}

/** Abre o app com dados de usuário isolados; os diálogos nativos são trocados por respostas pré-definidas. */
export const test = base.extend<Fixtures>({
  appEnv: [{}, { option: true }],
  appArgs: [[], { option: true }],

  workspace: async ({}, use) => {
    const dir = mkdtempSync(join(tmpdir(), 'editor-e2e-'))
    mkdirSync(join(dir, 'src'))
    writeFileSync(join(dir, 'leia-me.md'), '# Título do documento\n\nUm parágrafo com **negrito**.\n\n- item 1\n- item 2\n')
    writeFileSync(join(dir, 'dados.json'), JSON.stringify({ nome: 'Ana', itens: [1, 2, 3], endereco: { cidade: 'Recife' } }, null, 2))
    writeFileSync(join(dir, 'quebrado.json'), '{ "a": 1, }')
    writeFileSync(join(dir, 'src', 'a.ts'), 'const laranja = 1\n')
    writeFileSync(join(dir, 'notas.txt'), 'primeira laranja\nsegunda laranja\n')
    await use({ dir, file: (rel) => join(dir, rel) })
    rmSync(dir, { recursive: true, force: true })
  },

  app: async ({ workspace, appEnv, appArgs }, use) => {
    const userData = mkdtempSync(join(tmpdir(), 'editor-e2e-data-'))
    const app = await electron.launch({
      args: [resolve('out/main/index.js'), `--user-data-dir=${userData}`, '--lang=pt-BR', ...appArgs.map((a) => a.replace('{workspace}', workspace.dir))],
      ...(Object.keys(appEnv).length ? { env: { ...(process.env as Record<string, string>), ...appEnv } } : {}),
      colorScheme: 'light' // o app segue o tema do sistema; os testes partem sempre do claro
    })
    await use(app)
    // Se o teste deixou texto não salvo, o app pergunta ao fechar: responde "Não salvar".
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBox = (async () => ({ response: 1, checkboxChecked: false })) as typeof dialog.showMessageBox
    })
    await app.close()
    rmSync(userData, { recursive: true, force: true })
  },

  page: async ({ app }, use) => {
    const page = await app.firstWindow()
    await page.waitForSelector('[role=tab]') // documento inicial carregado
    await use(page)
  }
})

/** Faz o diálogo "Abrir arquivos" / "Abrir pasta" devolver os caminhos indicados. */
export async function stubOpenDialog(app: ElectronApplication, paths: string[]): Promise<void> {
  await app.evaluate(({ dialog }, filePaths) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths })) as typeof dialog.showOpenDialog
  }, paths)
}

export async function stubSaveDialog(app: ElectronApplication, filePath: string): Promise<void> {
  await app.evaluate(({ dialog }, p) => {
    dialog.showSaveDialog = (async () => ({ canceled: false, filePath: p })) as typeof dialog.showSaveDialog
  }, filePath)
}

export { expect }

// Os nomes do item nos seis idiomas não têm caracteres especiais de expressão regular.
const LANGUAGE_MENU = new RegExp(`^(${LOCALES.map((l) => translate(l.code, 'menu.prefs.language')).join('|')})$`)

/** Abre Preferências → Idioma do Meu Editor de Arquivos (em qualquer idioma) e devolve o submenu. */
export async function openLanguageMenu(page: Page): Promise<Locator> {
  await page.locator('nav button').nth(7).click() // menu Preferências
  await page.getByRole('menuitem', { name: LANGUAGE_MENU }).hover()
  await expect(page.getByRole('menu')).toHaveCount(2) // o submenu abriu
  return page.getByRole('menu').nth(1)
}

/** Troca o idioma do app pelo menu Preferências (o nome do idioma é o da lista, ex.: "English"). */
export async function chooseLocale(page: Page, name: string): Promise<void> {
  const menu = await openLanguageMenu(page)
  await menu.getByRole('menuitem', { name, exact: true }).click()
}
