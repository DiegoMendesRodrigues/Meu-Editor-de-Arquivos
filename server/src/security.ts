// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'

/**
 * Senhas: scrypt (embutido no Node, sem dependência nativa) com sal aleatório.
 * Tokens de sessão e de redefinição: aleatórios; só o hash SHA-256 fica no banco.
 */
const N = 32768
const R = 8
const P = 1
const KEY_LEN = 64

/** Servidor ocupado demais para calcular mais senhas agora (vira 429 na API). */
export class ScryptBusyError extends Error {}

/**
 * Cada scrypt usa ~32 MB: no máximo 4 ao mesmo tempo e 64 na fila. Um volume de logins (de muitos IPs, ou com
 * X-Forwarded-For forjado) não esgota a memória; o excedente recebe 429.
 */
const MAX_ACTIVE = 4
const MAX_QUEUED = 64
let active = 0
const queue: (() => void)[] = []

async function slot<T>(task: () => Promise<T>): Promise<T> {
  if (active >= MAX_ACTIVE) {
    if (queue.length >= MAX_QUEUED) throw new ScryptBusyError('busy')
    await new Promise<void>((resolve) => queue.push(resolve))
  }
  active++
  try {
    return await task()
  } finally {
    active--
    queue.shift()?.()
  }
}

function scryptAsync(password: string, salt: Buffer, opts: ScryptOptions): Promise<Buffer> {
  return slot(
    () =>
      new Promise((resolve, reject) => {
        scrypt(password, salt, KEY_LEN, opts, (err, key) => (err ? reject(err) : resolve(key)))
      })
  )
}

const options = (n: number, r: number, p: number): ScryptOptions => ({ N: n, r, p, maxmem: 128 * n * r * 2 })

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await scryptAsync(password.normalize('NFKC'), salt, options(N, R, P))
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, salt, hash] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  const key = await scryptAsync(password.normalize('NFKC'), Buffer.from(salt, 'base64'), options(Number(n), Number(r), Number(p)))
  return key.length === expected.length && timingSafeEqual(key, expected)
}

export const newToken = (): string => randomBytes(32).toString('base64url')
export const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex')
