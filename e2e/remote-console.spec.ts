// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Console SSH/Telnet de ponta a ponta com o servidor SSH local de teste (127.0.0.1, shell de eco): item logo após
 * "Abrir o terminal", conexão cadastrada sem senha (pedida ao conectar), chave do servidor confiada pela
 * confirmação nativa, comando e eco, duas abas, registro local e SFTP pelas Transferências com envio no Ctrl+S.
 * Telnet fica desligado por padrão.
 */
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { startSftpServer, type RunningSftpServer } from '../src/main/transfer/testing/sftpServer.ts'

const PASSWORD = 'senha-de-teste'

/** Responde às confirmações nativas com a ação (botão 1) e guarda as mensagens mostradas. */
async function acceptNativeDialogs(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ dialog }) => {
    const g = globalThis as unknown as { __boxes: string[] }
    g.__boxes = []
    dialog.showMessageBox = (async (...args: unknown[]) => {
      const options = (args.length > 1 ? args[1] : args[0]) as Electron.MessageBoxOptions
      g.__boxes.push(options.message)
      return { response: 1, checkboxChecked: false }
    }) as typeof dialog.showMessageBox
  })
}
const shownBoxes = (app: ElectronApplication): Promise<string[]> => app.evaluate(() => (globalThis as unknown as { __boxes: string[] }).__boxes)

async function openConsole(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Abrir o console SSH\/Telnet/ }).click()
  await expect(page.getByTestId('remote-console')).toBeVisible()
}

async function addProfile(page: Page, p: { name: string; protocol?: 'ssh' | 'telnet'; port: number }): Promise<void> {
  const form = page.getByTestId('remote-form')
  await expect(form).toBeVisible()
  await form.getByLabel('Nome', { exact: true }).fill(p.name)
  if (p.protocol === 'telnet') await form.getByLabel('Protocolo').selectOption('telnet')
  await form.getByLabel('Servidor', { exact: true }).fill('127.0.0.1')
  await form.getByLabel('Porta', { exact: true }).fill(String(p.port))
  if (p.protocol !== 'telnet') await form.getByLabel('Usuário', { exact: true }).fill('tester')
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByTestId('remote-connections')).toContainText(p.name)
}

const screen = (page: Page) => page.locator('[data-remote-terminal]:visible .xterm-rows')

test.describe('Console SSH/Telnet', () => {
  let root: string
  let ssh: RunningSftpServer

  test.beforeAll(async () => {
    root = mkdtempSync(join(tmpdir(), 'mea-e2e-remote-'))
    ssh = await startSftpServer({ root: join(root, 'srv'), shell: true })
  })
  test.afterAll(async () => {
    await ssh.close()
    rmSync(root, { recursive: true, force: true })
  })

  test('conecta por SSH, ecoa comandos em duas abas, registra e edita pelo SFTP com envio no Ctrl+S', async ({ app, page }) => {
    writeFileSync(join(root, 'srv', 'config.txt'), 'porta=80\n')
    await acceptNativeDialogs(app)

    // O item fica logo depois de "Abrir o terminal".
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    const items = await page.locator('[role=menu]').first().getByRole('menuitem').allTextContents()
    const terminal = items.findIndex((t) => t.startsWith('Abrir o terminal'))
    expect(items[terminal + 1]).toMatch(/^Abrir o console SSH\/Telnet/)
    await page.keyboard.press('Escape')

    await openConsole(page)
    await page.getByTestId('remote-console').getByRole('button', { name: 'Nova conexão' }).click()
    await addProfile(page, { name: 'Servidor de teste', port: ssh.port })
    await page.getByTestId('remote-connections').getByRole('button', { name: 'Conectar' }).click()

    // Sem senha guardada: pedida agora (não lembrada).
    const ask = page.getByTestId('remote-credentials')
    await expect(ask).toBeVisible()
    await ask.getByRole('textbox').fill(PASSWORD)
    await ask.getByRole('button', { name: 'Conectar' }).click()
    await expect(screen(page)).toContainText('bem-vindo ao servidor de teste')
    expect((await shownBoxes(app)).some((m) => m.includes('Primeira conexão com este servidor'))).toBe(true)
    await expect(page.getByRole('tab', { name: /Servidor de teste \(SSH\)/ })).toHaveCount(1)

    await page.locator('[data-remote-terminal]:visible .xterm-screen').click()
    await page.keyboard.type('uname')
    await page.keyboard.press('Enter')
    await expect(screen(page)).toContainText('eco: uname')

    // Registro local: aviso nativo na primeira vez e arquivo gravado sem a senha.
    await page.getByTestId('remote-console').getByRole('button', { name: 'Registro local da sessão' }).click()
    await expect(page.getByTestId('remote-console').getByRole('button', { name: 'Registro local da sessão' })).toHaveAttribute('aria-pressed', 'true')
    expect((await shownBoxes(app)).some((m) => m.includes('Ligar o registro local'))).toBe(true)
    await page.locator('[data-remote-terminal]:visible .xterm-screen').click()
    await page.keyboard.type('registrado')
    await page.keyboard.press('Enter')
    await expect(screen(page)).toContainText('eco: registrado')
    const userData = await app.evaluate(({ app: electronApp }) => electronApp.getPath('userData'))
    const logsDir = join(userData, 'remote-logs')
    await expect.poll(() => (existsSync(logsDir) ? readdirSync(logsDir).length : 0)).toBe(1)
    await expect.poll(() => readFileSync(join(logsDir, readdirSync(logsDir)[0]!), 'utf8')).toContain('eco: registrado')
    expect(readFileSync(join(logsDir, readdirSync(logsDir)[0]!), 'utf8')).not.toContain(PASSWORD)

    // Segunda aba: a senha não lembrada fica só na memória enquanto o app está aberto; a chave já é conhecida.
    const boxesBefore = (await shownBoxes(app)).length
    await page.getByTestId('remote-console').getByRole('button', { name: 'Nova sessão' }).click()
    await page.getByTestId('remote-connections').getByRole('button', { name: 'Conectar' }).click()
    await expect(ask).toHaveCount(0)
    await expect(page.getByRole('tab', { name: /Servidor de teste \(SSH\)/ })).toHaveCount(2)
    await expect(screen(page)).toContainText('bem-vindo ao servidor de teste')
    expect((await shownBoxes(app)).slice(boxesBefore).some((m) => m.includes('Primeira conexão'))).toBe(false)

    // SFTP pelas Transferências: abre o arquivo e o Ctrl+S envia ao servidor.
    await page.getByTestId('remote-console').getByRole('button', { name: 'Abrir SFTP do servidor' }).click()
    const manager = page.getByRole('dialog')
    await expect(manager.getByRole('option', { name: /config\.txt/ })).toBeVisible()
    await page.keyboard.press('Escape')
    const panel = page.getByTestId('transfer-panel')
    await panel.getByRole('option', { name: /config\.txt/ }).dblclick()
    await expect(page.getByRole('tab', { name: /config\.txt/ })).toBeVisible()
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('host=0.0.0.0')
    await page.keyboard.press('Control+S')
    await expect.poll(() => readFileSync(join(root, 'srv', 'config.txt'), 'utf8')).toBe('porta=80\nhost=0.0.0.0')

    // Fechar uma aba mantém a outra.
    await page.getByRole('tab', { name: /Servidor de teste \(SSH\)/ }).first().getByRole('button', { name: /^Fechar/ }).click()
    await expect(page.getByRole('tab', { name: /Servidor de teste \(SSH\)/ })).toHaveCount(1)
  })

  test('Telnet fica desligado por padrão, com aviso no cadastro', async ({ app, page }) => {
    await acceptNativeDialogs(app)
    await openConsole(page)
    await page.getByTestId('remote-console').getByRole('button', { name: 'Nova conexão' }).click()
    await page.getByTestId('remote-form').getByLabel('Protocolo').selectOption('telnet')
    await expect(page.getByTestId('remote-telnet-warning')).toContainText('sem criptografia')
    await addProfile(page, { name: 'Roteador antigo', protocol: 'telnet', port: 2323 })
    await page.getByTestId('remote-connections').getByRole('button', { name: 'Conectar' }).click()
    await expect(page.getByTestId('remote-error')).toHaveAttribute('data-code', 'telnetDisabled')

    // Ligar o Telnet pede confirmação nativa.
    await page.getByTestId('remote-console').getByRole('button', { name: 'Configurações do console' }).click()
    await page.getByTestId('remote-settings').getByLabel('Permitir conexões Telnet').click()
    await expect(page.getByTestId('remote-settings').getByLabel('Permitir conexões Telnet')).toBeChecked()
    expect((await shownBoxes(app)).some((m) => m.includes('Permitir conexões Telnet?'))).toBe(true)
  })
})
