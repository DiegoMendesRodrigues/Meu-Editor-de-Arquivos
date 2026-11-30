// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { readFile, writeFile } from 'node:fs/promises'
import { renameWithRetry } from '../fsRetry'
import { join } from 'node:path'
import { app, safeStorage } from 'electron'
import log from 'electron-log/main'
import { SecretVault } from './secrets'

/**
 * Cofre gravado num arquivo da pasta de dados, cifrado pelo safeStorage. No Linux sem chaveiro, o Electron
 * pode usar o "basic_text" (chave fixa no código) e ainda dizer que há cifra: nesse caso os segredos ficam
 * só na memória. `label` só identifica o cofre no log (nenhum nome ou valor de segredo vai para o log).
 */
export function createFileVault(fileName: string, label: string): SecretVault {
  const vaultPath = (): string => join(app.getPath('userData'), fileName)
  return new SecretVault(
    {
      available: async () =>
        (await safeStorage.isAsyncEncryptionAvailable()) && (process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text'),
      encrypt: async (plain) => (await safeStorage.encryptStringAsync(plain)).toString('base64'),
      // Os dados da API síncrona antiga são lidos normalmente pela assíncrona.
      decrypt: async (encoded) => (await safeStorage.decryptStringAsync(Buffer.from(encoded, 'base64'))).result
    },
    {
      read: async () => {
        try {
          return await readFile(vaultPath(), 'utf8')
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
          throw err
        }
      },
      write: async (text) => {
        const tmp = `${vaultPath()}.tmp`
        await writeFile(tmp, text, 'utf8')
        await renameWithRetry(tmp, vaultPath())
      }
    },
    (message) => log.warn(`${label}: ${message}`)
  )
}

/** Cofre de segredos do Cliente de API (instância única do Main). Use secretVault.get só no Main. */
export const secretVault = createFileVault('api-secrets.json', 'Cliente de API')
