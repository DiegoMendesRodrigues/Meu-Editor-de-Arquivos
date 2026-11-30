// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Montagem do console SSH/Telnet no Main (Electron): arquivos em `userData`, cofre próprio
 * (`remote-secrets.json`), servidores conhecidos e registros locais (`remote-logs/`).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { app } from 'electron'
import log from 'electron-log/main'
import { createFileVault } from '../api/vault'
import { renameWithRetry } from '../fsRetry'
import { RemoteSecretStore } from './secrets'
import { KnownHosts, RemoteProfiles, RemoteSettingsStore, type JsonStorage } from './store'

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
  await writeFile(tmp, text, { encoding: 'utf8', mode: 0o600 })
  await renameWithRetry(tmp, path)
}

const fileStorage = (name: string): JsonStorage => ({
  read: () => readText(dataPath(name)),
  write: (text) => writeAtomic(dataPath(name), text),
  backup: (text) => writeAtomic(dataPath(name.replace(/\.json$/, `.invalid-${Date.now()}.json`)), text)
})

const warn = (label: string) => (message: string) => log.warn(`Console remoto (${label}): ${message}`)

export const remoteProfiles = new RemoteProfiles(fileStorage('remote-connections.json'), warn('perfis'))
export const remoteKnownHosts = new KnownHosts(fileStorage('remote-known-hosts.json'), warn('servidores conhecidos'))
export const remoteSettings = new RemoteSettingsStore(fileStorage('remote-settings.json'), warn('configurações'))
export const remoteSecrets = new RemoteSecretStore(createFileVault('remote-secrets.json', 'Console remoto'))
export const remoteLogsDir = (): string => dataPath('remote-logs')
