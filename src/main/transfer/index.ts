// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Montagem da Transferência de Arquivos no Main (Electron): arquivos em `userData`, cofre próprio, providers
 * reais e envio dos eventos à janela que usa o módulo.
 */
import { readFileSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { renameWithRetry } from '../fsRetry'
import { dirname, join } from 'node:path'
import { app, type WebContents } from 'electron'
import log from 'electron-log/main'
import type { TransferEvent, TransferProtocol } from '@shared/transfer'
import { createFileVault } from '../api/vault'
import { TransferCredentialStore } from './credentials'
import { TransferManager } from './manager'
import { ProfilesRepository } from './profiles'
import type { TransferProvider } from './provider'
import { FtpProvider } from './providers/ftp'
import { SftpProvider } from './providers/sftp'
import { TransferSettingsStore } from './settings'
import { WorkCopyRegistry } from './workCopies'

const dataPath = (name: string): string => join(app.getPath('userData'), name)

async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8')
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw err
  }
}

async function writeAtomic(path: string, text: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  const tmp = `${path}.tmp`
  await writeFile(tmp, text, 'utf8')
  await renameWithRetry(tmp, path)
}

const fileStorage = (name: string) => ({
  read: () => readText(dataPath(name)),
  write: (text: string) => writeAtomic(dataPath(name), text)
})

export function createProvider(protocol: TransferProtocol): TransferProvider {
  return protocol === 'sftp' ? new SftpProvider() : new FtpProvider(protocol)
}

/** Autoridade extra para testes com servidores FTPS locais (nunca no pacote final). */
function testCa(): string[] | undefined {
  const path = process.env['MEA_TEST_TRANSFER_CA']
  if (app.isPackaged || !path) return undefined
  try {
    return [readFileSync(path, 'utf8')]
  } catch {
    return undefined
  }
}

/** Janela que recebe os eventos (a última que chamou o módulo). */
let owner: WebContents | null = null
export const setTransferEventTarget = (contents: WebContents): void => {
  owner = contents
}

const emit = (event: TransferEvent): void => {
  if (owner && !owner.isDestroyed()) owner.send('transfer:event', event)
}

export const transferVault = createFileVault('transfer-secrets.json', 'Transferência de Arquivos')
export const transferSettings = new TransferSettingsStore(fileStorage('transfer-settings.json'))

const profiles = new ProfilesRepository(
  {
    ...fileStorage('transfer-connections.json'),
    backup: (text) => writeAtomic(dataPath(`transfer-connections.invalid-${Date.now()}.json`), text)
  },
  (message) => log.warn(`Transferência: ${message}`)
)

export const transferCredentials = new TransferCredentialStore(transferVault)

export const transferManager = new TransferManager({
  profiles,
  credentials: transferCredentials,
  workCopies: new WorkCopyRegistry(() => dataPath('transfer-work'), fileStorage('transfer-workcopies.json')),
  createProvider,
  settings: () => transferSettings.get(),
  emit,
  extraCa: testCa,
  log: (message) => log.info(`Transferência: ${message}`)
})

export async function initTransfer(): Promise<void> {
  await transferSettings.load()
}

/** Fechamento do app: cancela as tarefas e fecha as conexões. */
export async function shutdownTransfers(): Promise<void> {
  await transferManager.shutdown().catch((err) => log.warn(`Transferência: falha ao encerrar: ${String(err)}`))
}

