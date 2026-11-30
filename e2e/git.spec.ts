// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import type { ElectronApplication } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'

const git = (cwd: string, ...args: string[]): string => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

/** Responde à próxima janela de confirmação nativa (0 = Cancelar, 1 = confirmar). */
async function answerConfirm(app: ElectronApplication, response: number): Promise<void> {
  await app.evaluate(({ dialog }, r) => {
    dialog.showMessageBox = (async () => ({ response: r, checkboxChecked: false })) as typeof dialog.showMessageBox
  }, response)
}

test.describe('controle de versão (Git local)', () => {
  test('inicializa, prepara, faz commit, mostra o branch no rodapé e descarta com confirmação', async ({ app, page, workspace }) => {
    await stubOpenDialog(app, [workspace.dir])
    await page.keyboard.press('Control+Shift+K')
    // O controle de versão fica na sua própria área da barra lateral.
    await page.getByRole('combobox', { name: 'Área da barra lateral' }).selectOption({ label: 'Controle de versão' })
    const panel = page.locator('section[data-section="git"]')
    await expect(panel.getByTestId('git-no-repo')).toBeVisible()

    await panel.getByRole('button', { name: 'Inicializar repositório' }).click()
    const untracked = panel.getByTestId('git-untracked')
    await expect(untracked).toContainText('leia-me.md')
    git(workspace.dir, 'config', 'user.name', 'Teste E2E')
    git(workspace.dir, 'config', 'user.email', 'e2e@example.com')
    git(workspace.dir, 'config', 'core.autocrlf', 'false')

    await panel.hover()
    await untracked.getByRole('button', { name: 'Preparar todas' }).click({ force: true })
    await expect(panel.getByTestId('git-staged')).toContainText('notas.txt')

    await panel.getByTestId('git-commit-message').fill('Primeiro commit')
    await panel.getByTestId('git-commit-message').press('Control+Enter')
    await expect(panel.getByText('Nenhuma alteração.')).toBeVisible()
    expect(git(workspace.dir, 'log', '--format=%s')).toBe('Primeiro commit')
    await expect(page.getByTestId('status-git')).toContainText(git(workspace.dir, 'branch', '--show-current'))

    // Alteração feita fora do app aparece depois de atualizar; descartar pede confirmação (Cancelar mantém).
    writeFileSync(workspace.file('notas.txt'), 'mudou\n')
    await panel.getByRole('button', { name: 'Atualizar' }).click({ force: true })
    const unstaged = panel.getByTestId('git-unstaged')
    await expect(unstaged).toContainText('notas.txt')
    await expect(page.getByTestId('status-git')).toContainText('1 alteração')

    await answerConfirm(app, 0)
    await unstaged.getByRole('button', { name: 'Descartar alterações' }).first().click({ force: true })
    await expect(unstaged).toContainText('notas.txt')
    expect(readFileSync(workspace.file('notas.txt'), 'utf8')).toBe('mudou\n')

    await answerConfirm(app, 1)
    await unstaged.getByRole('button', { name: 'Descartar alterações' }).first().click({ force: true })
    await expect(panel.getByText('Nenhuma alteração.')).toBeVisible()
    expect(readFileSync(workspace.file('notas.txt'), 'utf8')).toBe('primeira laranja\nsegunda laranja\n')
  })

  test('Ferramentas → Utilizar Git → Branches cria e troca de branch', async ({ app, page, workspace }) => {
    git(workspace.dir, 'init', '-b', 'main')
    git(workspace.dir, 'config', 'user.name', 'Teste E2E')
    git(workspace.dir, 'config', 'user.email', 'e2e@example.com')
    git(workspace.dir, 'add', '-A')
    git(workspace.dir, 'commit', '-m', 'inicial')
    await stubOpenDialog(app, [workspace.dir])
    await page.keyboard.press('Control+Shift+K')
    await page.getByRole('combobox', { name: 'Área da barra lateral' }).selectOption({ label: 'Controle de versão' })
    await expect(page.getByTestId('git-panel')).toBeVisible()

    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Utilizar Git', exact: true }).hover()
    await page.getByRole('menuitem', { name: 'Branches...' }).click()
    const dialog = page.getByRole('dialog', { name: 'Branches' })
    await dialog.getByLabel('Novo branch (criado a partir do atual)').fill('feature/teste')
    await dialog.getByRole('button', { name: 'Criar e trocar' }).click()
    await expect(page.getByTestId('status-git')).toContainText('feature/teste')
    expect(git(workspace.dir, 'branch', '--show-current')).toBe('feature/teste')
  })

  test('Ferramentas: "Utilizar Git", "Utilizar GitHub", "Utilizar GitLab" e "Transferências (SFTP, FTPS ou FTP)", nessa ordem, antes de um divisor e de "Verificar ortografia"', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    const entries = await page.locator('[role=menu]').first().evaluate((menu) =>
      [...menu.children].map((el) => (el.getAttribute('role') === 'separator' ? '---' : (el.textContent ?? '').trim()))
    )
    const git = entries.findIndex((e) => e.startsWith('Utilizar Git') && !e.startsWith('Utilizar GitHub'))
    expect(git).toBeGreaterThan(0)
    expect(entries[git - 1]).toBe('---')
    expect(entries[git + 1]).toMatch(/^Utilizar GitHub/)
    expect(entries[git + 2]).toMatch(/^Utilizar GitLab/)
    expect(entries[git + 3]).toMatch(/^Transferências \(SFTP, FTPS ou FTP\)/)
    expect(entries[git + 4]).toBe('---')
    expect(entries[git + 5]).toMatch(/^Verificar ortografia/)

    await page.getByRole('menuitem', { name: 'Utilizar Git', exact: true }).hover()
    const sub = page.locator('[role=menu]').nth(1)
    await expect(sub.getByRole('menuitem')).toHaveText([
      'Inicializar repositório...',
      'Clonar repositório...',
      'Abrir repositório...',
      'Alterações',
      'Commit',
      'Branches...',
      'Histórico...',
      'Comparar versões...',
      'Fetch',
      'Pull',
      'Push',
      'Stash...',
      'Tags...',
      'Configurações Git...'
    ])
  })

  test('as Configurações de integração trazem o Client ID do GitHub App oficial', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Utilizar GitHub' }).hover()
    await page.getByRole('menuitem', { name: 'Configurações de integração...' }).click()
    const dialog = page.getByRole('dialog', { name: 'Configurações de integração' })
    await expect(dialog.getByLabel('Client ID do GitHub App')).toHaveValue('Iv23liHb10YpTbcHM0LX')
  })
})
