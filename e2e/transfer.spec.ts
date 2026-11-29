// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Transferência de Arquivos de ponta a ponta, com servidores locais de teste (127.0.0.1): SFTP (chave do
 * servidor confiada pela confirmação nativa), edição remota com publicação explícita e conflito, FTP sem
 * criptografia (aviso), envio do arquivo atual e FTPS explícito com a CA de teste.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, stubOpenDialog, test } from './fixtures'
import { startFtpServer, TEST_CA, type RunningFtpServer } from '../src/main/transfer/testing/ftpServer.ts'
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

async function openSubmenu(page: Page, item: string): Promise<void> {
  await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Transferências (SFTP, FTPS ou FTP)', exact: true }).hover()
  await page.locator('[role=menu]').nth(1).getByRole('menuitem', { name: item, exact: true }).click()
}

/** Cadastra a conexão pela janela "Gerenciar conexões..." (a senha vai direto para o cofre do Main). */
async function addConnection(page: Page, c: { name: string; protocol: string; port: number }): Promise<void> {
  await openSubmenu(page, 'Gerenciar conexões...')
  await page.getByTestId('transfer-connections').getByRole('button', { name: 'Nova conexão' }).click()
  const form = page.getByTestId('transfer-form')
  await form.getByLabel('Nome da conexão').fill(c.name)
  await form.getByLabel('Protocolo').selectOption(c.protocol)
  await form.getByLabel('Servidor').fill('127.0.0.1')
  await form.getByLabel('Porta').fill(String(c.port))
  await form.getByLabel('Usuário').fill('tester')
  await form.getByLabel('Senha').fill(PASSWORD)
  await form.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByTestId('transfer-connections').getByTestId('transfer-connection').filter({ hasText: c.name })).toBeVisible()
}

async function connectFromList(page: Page, name: string): Promise<void> {
  const row = page.getByTestId('transfer-connections').getByTestId('transfer-connection').filter({ hasText: name })
  await row.getByRole('button', { name: 'Conectar' }).click()
  await expect(row.getByRole('button', { name: 'Desconectar' })).toBeVisible()
  await page.keyboard.press('Escape')
}

test.describe('Transferência de Arquivos', () => {
  let root: string
  let sftp: RunningSftpServer
  let ftp: RunningFtpServer

  test.beforeAll(async () => {
    root = mkdtempSync(join(tmpdir(), 'mea-e2e-transfer-'))
    sftp = await startSftpServer({ root: join(root, 'sftp') })
    ftp = await startFtpServer({ root: join(root, 'ftp') })
  })
  test.afterAll(async () => {
    await Promise.all([sftp.close(), ftp.close()])
    rmSync(root, { recursive: true, force: true })
  })

  test('o submenu Ferramentas → Transferências (SFTP, FTPS ou FTP) tem os itens na ordem', async ({ page }) => {
    await page.getByRole('button', { name: 'Ferramentas', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Transferências (SFTP, FTPS ou FTP)', exact: true }).hover()
    const sub = page.locator('[role=menu]').nth(1)
    await expect(sub.getByRole('menuitem')).toHaveText([
      'Conectar ao servidor...',
      'Desconectar',
      'Gerenciar conexões...',
      'Enviar arquivo atual...',
      'Enviar arquivos...',
      'Baixar arquivos...',
      'Abrir gerenciador de transferências',
      'Configurações de transferência...'
    ])
    // Sem conexão ativa, "Desconectar" fica desabilitado.
    await expect(sub.getByRole('menuitem', { name: 'Desconectar' })).toHaveAttribute('data-disabled', '')
  })

  test('SFTP: confia na chave do servidor, abre um arquivo remoto, salva localmente, publica e detecta conflito', async ({ app, page }) => {
    writeFileSync(join(root, 'sftp', 'notas.txt'), 'versão do servidor\n')
    await acceptNativeDialogs(app)
    await addConnection(page, { name: 'Servidor SFTP', protocol: 'sftp', port: sftp.port })
    await connectFromList(page, 'Servidor SFTP')
    expect((await shownBoxes(app)).some((m) => m.includes('Confiar na chave deste servidor SSH'))).toBe(true)

    // A área da barra lateral aparece com a pasta remota.
    const panel = page.getByTestId('transfer-panel')
    await expect(panel).toBeVisible()
    await expect(panel.locator('[data-state="connected"]')).toBeVisible()
    const file = panel.getByRole('option', { name: /notas\.txt/ })
    await expect(file).toBeVisible()
    await file.dblclick()
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toBeVisible()
    await expect(page.locator('.monaco-editor .view-line').first()).toContainText('versão do servidor')
    await expect(page.getByTestId('status-transfer')).toContainText('Servidor SFTP: /notas.txt')

    // Salvar grava só a cópia local: o servidor não muda até publicar.
    await page.locator('.monaco-editor').click()
    await page.keyboard.press('Control+End')
    await page.keyboard.type('editado no app')
    await page.keyboard.press('Control+S')
    await expect(page.getByTestId('status-transfer')).toHaveAttribute('data-unpublished', '')
    expect(readFileSync(join(root, 'sftp', 'notas.txt'), 'utf8')).toBe('versão do servidor\n')

    await page.getByTestId('status-transfer').getByRole('button', { name: 'Publicar' }).click()
    await expect.poll(() => readFileSync(join(root, 'sftp', 'notas.txt'), 'utf8')).toBe('versão do servidor\neditado no app')
    await expect(page.getByTestId('status-transfer')).not.toHaveAttribute('data-unpublished', '')

    // Outra pessoa altera o arquivo no servidor: publicar de novo abre a janela de conflito.
    await new Promise((r) => setTimeout(r, 1100))
    writeFileSync(join(root, 'sftp', 'notas.txt'), 'alterado por outra pessoa, com outro tamanho\n')
    await page.locator('.monaco-editor').click()
    await page.keyboard.type('!')
    await page.keyboard.press('Control+S')
    await page.getByTestId('status-transfer').getByRole('button', { name: 'Publicar' }).click()
    const conflict = page.getByTestId('transfer-conflict')
    await expect(conflict).toBeVisible()
    await conflict.getByRole('button', { name: 'Baixar a versão do servidor (descarta a minha)' }).click()
    await expect(page.locator('.monaco-editor .view-line').first()).toContainText('alterado por outra pessoa')
    expect(readFileSync(join(root, 'sftp', 'notas.txt'), 'utf8')).toBe('alterado por outra pessoa, com outro tamanho\n')
  })

  test('FTP sem criptografia: aviso nativo e "Enviar arquivo atual..." para a pasta escolhida', async ({ app, page, workspace }) => {
    await acceptNativeDialogs(app)
    await addConnection(page, { name: 'FTP antigo', protocol: 'ftp', port: ftp.port })
    await connectFromList(page, 'FTP antigo')
    expect((await shownBoxes(app)).some((m) => m.includes('Conectar sem criptografia'))).toBe(true)

    // Abre um arquivo local e envia para o servidor.
    await stubOpenDialog(app, [workspace.file('notas.txt')])
    await page.keyboard.press('Control+O')
    await expect(page.getByRole('tab', { name: /notas\.txt/ })).toBeVisible()
    await openSubmenu(page, 'Enviar arquivo atual...')
    const pick = page.getByTestId('transfer-pick-target')
    await expect(pick).toBeVisible()
    await pick.getByRole('button', { name: 'Enviar' }).click()
    await expect.poll(() => {
      try {
        return readFileSync(join(root, 'ftp', 'notas.txt'), 'utf8')
      } catch {
        return ''
      }
    }).toBe('primeira laranja\nsegunda laranja\n')

    // A fila mostra a tarefa concluída no gerenciador.
    await openSubmenu(page, 'Abrir gerenciador de transferências')
    const manager = page.getByTestId('transfer-manager')
    await expect(manager.getByTestId('transfer-task').filter({ hasText: 'notas.txt' }).first()).toHaveAttribute('data-status', 'completed')
  })

  test('erro de autenticação aparece como mensagem traduzida, sem a resposta do servidor', async ({ app, page }) => {
    await acceptNativeDialogs(app)
    await openSubmenu(page, 'Gerenciar conexões...')
    await page.getByTestId('transfer-connections').getByRole('button', { name: 'Nova conexão' }).click()
    const form = page.getByTestId('transfer-form')
    await form.getByLabel('Nome da conexão').fill('Senha errada')
    await form.getByLabel('Protocolo').selectOption('ftp')
    // FTP sem criptografia: o formulário avisa antes de salvar.
    await expect(form.getByTestId('transfer-ftp-warning')).toBeVisible()
    await form.getByLabel('Servidor').fill('127.0.0.1')
    await form.getByLabel('Porta').fill(String(ftp.port))
    await form.getByLabel('Usuário').fill('tester')
    await form.getByLabel('Senha').fill('errada')
    await form.getByRole('button', { name: 'Testar conexão' }).click()
    const error = form.getByTestId('transfer-error')
    await expect(error).toHaveAttribute('data-code', 'authFailed')
    await expect(error).toContainText('Usuário, senha ou chave recusados pelo servidor.')
    await expect(error).not.toContainText('Login incorrect')
  })
})

test.describe('Transferência de Arquivos: FTPS', () => {
  test.use({ appEnv: { MEA_TEST_TRANSFER_CA: TEST_CA } })
  let root: string
  let ftps: RunningFtpServer
  test.beforeAll(async () => {
    root = mkdtempSync(join(tmpdir(), 'mea-e2e-ftps-'))
    ftps = await startFtpServer({ root: join(root, 'ftps'), tls: 'explicit' })
    writeFileSync(join(root, 'ftps', 'config.ini'), '[a]\nb=1\n')
  })
  test.afterAll(async () => {
    await ftps.close()
    rmSync(root, { recursive: true, force: true })
  })

  test('FTPS explícito com certificado válido conecta sem perguntar e lista a pasta', async ({ app, page }) => {
    await acceptNativeDialogs(app)
    await addConnection(page, { name: 'FTPS seguro', protocol: 'ftps-explicit', port: ftps.port })
    await connectFromList(page, 'FTPS seguro')
    expect(await shownBoxes(app)).toEqual([])
    await expect(page.getByTestId('transfer-panel').getByRole('option', { name: /config\.ini/ })).toBeVisible()
  })
})
