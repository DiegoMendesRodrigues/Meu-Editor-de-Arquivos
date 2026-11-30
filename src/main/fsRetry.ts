// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * No Windows, renomear por cima de um arquivo falha por instantes (EPERM, EACCES, EBUSY) enquanto o antivírus ou
 * o indexador ainda o tem aberto, principalmente com a máquina carregada. Tenta de novo por menos de um segundo
 * antes de desistir; nos outros sistemas esses erros são reais e voltam na hora.
 */
import { rename as fsRename } from 'node:fs/promises'

const TRANSIENT = new Set(['EPERM', 'EACCES', 'EBUSY'])
const DELAYS_MS = [10, 20, 40, 80, 120, 160, 200, 250]

export interface RenameRetryOptions {
  platform?: NodeJS.Platform
  rename?: (from: string, to: string) => Promise<void>
  sleep?: (ms: number) => Promise<void>
}

const wait = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms))

export async function renameWithRetry(from: string, to: string, opts: RenameRetryOptions = {}): Promise<void> {
  const rename = opts.rename ?? fsRename
  const sleep = opts.sleep ?? wait
  const retries = (opts.platform ?? process.platform) === 'win32' ? DELAYS_MS : []
  for (let attempt = 0; ; attempt++) {
    try {
      return await rename(from, to)
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code
      if (attempt >= retries.length || !code || !TRANSIENT.has(code)) throw err
      await sleep(retries[attempt]!)
    }
  }
}
