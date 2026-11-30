// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Integração GitLab de ponta a ponta com um GitLab falso em 127.0.0.1 (http, aceito pela opção avançada com
 * confirmação nativa): ordem do menu, instância Self-Managed, Device Flow, projetos, clone com o token só no
 * cabeçalho, merge requests, issues, releases, pipelines/jobs com log e desconexão.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'
import { FAKE_APP_ID, FAKE_TOKEN, startFakeGitLab, type FakeGitLab } from './fakeGitlab'

async function acceptNativeDialogs(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ dialog, shell }) => {
    const g = globalThis as unknown as { __boxes: string[]; __opened: string[] }
    g.__boxes = []
    g.__opened = []
    dialog.showMessageBox = (async (...args: unknown[]) => {
      const options = (args.length > 1 ? args[1] : args[0]) as Electron.MessageBoxOptions
      g.__boxes.push(options.message)
      return { response: 1, checkboxChecked: false }
    }) as typeof dialog.showMessageBox
    shell.openExternal = (async (url: string) => void g.__opened.push(url)) as typeof shell.openExternal
  })
}
const shownBoxes = (app: ElectronApplication): Promise<string[]> => app.evaluate(() => (globalThis as unknown as { __boxes: string[] }).__boxes)

async function openGitLab(page: Page, item: string): Promise<void> {
  await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Utilizar GitLab', exact: true }).hover()
  await page.locator('[role=menu]').nth(1).getByRole('menuitem', { name: item }).click()
  await expect(page.getByTestId('gitlab-dialog')).toBeVisible()
}

test.describe('Integração GitLab', () => {
  let fake: FakeGitLab
  let root: string

  test.beforeAll(async () => {
    fake = await startFakeGitLab()
    root = mkdtempSync(join(tmpdir(), 'mea-e2e-gitlab-'))
  })
  test.afterAll(async () => {
    await fake.close()
    rmSync(root, { recursive: true, force: true })
  })

  test('Ferramentas: Git, GitHub, GitLab e Transferências, nessa ordem', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    const items = await page.locator('[role=menu]').first().getByRole('menuitem').allTextContents()
    const github = items.findIndex((t) => t.startsWith('Utilizar GitHub'))
    expect(items[github - 1]).toMatch(/^Utilizar Git$/)
    expect(items[github + 1]).toMatch(/^Utilizar GitLab/)
    expect(items[github + 2]).toMatch(/^Transferências/)
    await page.getByRole('menuitem', { name: 'Utilizar GitLab', exact: true }).hover()
    await expect(page.locator('[role=menu]').nth(1).getByRole('menuitem')).toHaveText([
      'Instâncias e conexão...',
      'Projetos...',
      'Merge requests...',
      'Issues...',
      'Releases...',
      'Pipelines...'
    ])
  })

  test('instância Self-Managed, Device Flow, projetos, clone, MR, issue, release, pipeline e desconexão', async ({ app, page }) => {
    await acceptNativeDialogs(app)
    await openGitLab(page, 'Instâncias e conexão...')
    const dialog = page.getByTestId('gitlab-dialog')
    await expect(dialog.getByTestId('gitlab-instance').first()).toContainText('GitLab.com')
    // Sem conexão, as outras áreas ficam desabilitadas.
    await expect(dialog.getByRole('tab', { name: 'Projetos' })).toBeDisabled()

    // Instância Self-Managed em http (só com a opção avançada e confirmação nativa).
    await dialog.getByRole('button', { name: 'Adicionar instância' }).click()
    const form = dialog.getByTestId('gitlab-instance-form')
    await form.getByLabel('Nome', { exact: true }).fill('GitLab de teste')
    await form.getByLabel('Endereço', { exact: true }).fill(fake.url)
    await form.getByLabel('Application ID', { exact: true }).fill(FAKE_APP_ID)
    await form.getByRole('button', { name: 'Salvar' }).click()
    await expect(dialog.getByTestId('gitlab-error')).toHaveAttribute('data-code', 'invalidUrl')
    await form.getByText('Opções avançadas').click()
    await form.getByLabel('Aceitar http sem criptografia').check()
    await expect(form).toContainText('sem criptografia e pode ser capturado')
    await form.getByRole('button', { name: 'Salvar' }).click()
    const row = dialog.getByTestId('gitlab-instance').filter({ hasText: 'GitLab de teste' })
    await expect(row).toBeVisible()
    expect((await shownBoxes(app)).some((m) => m.includes('Aceitar http sem criptografia'))).toBe(true)

    // Device Flow: o código aparece e a conexão conclui sozinha.
    await row.getByRole('button', { name: 'Conectar' }).click()
    await expect(dialog.getByTestId('gitlab-user-code')).toHaveText('GLAB-2026')
    await expect(row).toContainText('Conectado como ana', { timeout: 15_000 })
    const settings = readFileSync(join(await app.evaluate(({ app: a }) => a.getPath('userData')), 'gitlab-settings.json'), 'utf8')
    expect(settings).toContain('GitLab de teste')
    expect(settings).not.toContain(FAKE_TOKEN)

    // Projetos: pesquisa no servidor.
    await dialog.getByRole('tab', { name: 'Projetos' }).click()
    await expect(dialog.getByTestId('gitlab-project-row')).toContainText('grupo/projeto')
    await dialog.getByLabel('Pesquisar projetos').fill('inexistente')
    await expect(dialog.getByTestId('gitlab-projects')).toContainText('Nenhum projeto.')
    await dialog.getByLabel('Pesquisar projetos').fill('grupo')
    await expect(dialog.getByTestId('gitlab-project-row')).toHaveCount(1)

    // Merge requests do projeto escolhido: lista e criação.
    await dialog.getByTestId('gitlab-project-row').getByRole('button', { name: 'Usar' }).click()
    await expect(dialog.getByTestId('gitlab-project')).toContainText('grupo/projeto')
    await expect(dialog.getByTestId('gitlab-mr')).toContainText('Primeiro MR')
    await dialog.getByRole('button', { name: 'Novo merge request' }).click()
    const mrForm = dialog.getByTestId('gitlab-mr-form')
    await mrForm.getByLabel('Branch de origem').fill('feature-2')
    await mrForm.getByLabel('Título').fill('Ajuste de teste')
    await mrForm.getByRole('button', { name: 'Criar merge request' }).click()
    await expect(dialog.getByTestId('gitlab-mr').filter({ hasText: 'Ajuste de teste' })).toBeVisible()
    expect(fake.mergeRequests.at(-1)).toMatchObject({ title: 'Ajuste de teste', source_branch: 'feature-2', target_branch: 'main' })

    // Issues.
    await dialog.getByRole('tab', { name: 'Issues' }).click()
    await expect(dialog.getByTestId('gitlab-issue')).toContainText('Erro ao salvar')
    await dialog.getByRole('button', { name: 'Nova issue' }).click()
    await dialog.getByTestId('gitlab-issue-form').getByLabel('Título').fill('Issue criada no teste')
    await dialog.getByRole('button', { name: 'Criar issue' }).click()
    await expect(dialog.getByTestId('gitlab-issue').filter({ hasText: 'Issue criada no teste' })).toBeVisible()

    // Releases.
    await dialog.getByRole('tab', { name: 'Releases' }).click()
    await expect(dialog.getByTestId('gitlab-release')).toContainText('Versão 1.0.0')

    // Pipelines, jobs e log (sem códigos de cor).
    await dialog.getByRole('tab', { name: 'Pipelines' }).click()
    await expect(dialog.getByTestId('gitlab-pipeline')).toContainText('#501')
    await dialog.getByTestId('gitlab-pipeline').getByRole('button', { name: 'Jobs' }).click()
    await expect(dialog.getByTestId('gitlab-job')).toHaveCount(2)
    await dialog.getByTestId('gitlab-job').filter({ hasText: 'testar' }).getByRole('button', { name: 'Log' }).click()
    await expect(dialog.getByTestId('gitlab-job-log')).toContainText('FALHOU: 1 teste')
    await expect(dialog.getByTestId('gitlab-job-log')).not.toContainText('[32m')

    // Clone pelo Git Core: o token vai só no cabeçalho da requisição do Git.
    await dialog.getByRole('tab', { name: 'Projetos' }).click()
    await stubOpenDialog(app, [root])
    await dialog.getByTestId('gitlab-project-row').getByRole('button', { name: 'Clonar' }).click()
    await dialog.getByRole('button', { name: 'Clonar' }).click()
    await expect.poll(() => existsSync(join(root, 'projeto', 'README.md')), { timeout: 30_000 }).toBe(true)
    expect(fake.requests.some((r) => r.path.startsWith('/grupo/projeto.git/') && r.auth.toLowerCase().startsWith('basic '))).toBe(true)
    expect(readFileSync(join(root, 'projeto', '.git', 'config'), 'utf8')).not.toContain(FAKE_TOKEN)

    // Desconectar (a janela continua aberta depois do clone, como no GitHub).
    await page.getByRole('dialog', { name: 'GitLab' }).getByRole('button', { name: 'Fechar' }).click()
    await openGitLab(page, 'Instâncias e conexão...')
    await dialog.getByTestId('gitlab-instance').filter({ hasText: 'GitLab de teste' }).getByRole('button', { name: 'Desconectar' }).click()
    await expect(dialog.getByTestId('gitlab-instance').filter({ hasText: 'GitLab de teste' }).getByRole('button', { name: 'Conectar' })).toBeVisible()
    expect(fake.requests.some((r) => r.path === '/oauth/revoke')).toBe(true)
  })
})
