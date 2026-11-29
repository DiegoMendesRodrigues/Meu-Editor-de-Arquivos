// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Caminhos remotos (sempre POSIX, qualquer que seja o sistema local) e nomes vindos do servidor.
 * Um servidor malicioso pode devolver nomes como "../x" ou "a/b": eles são recusados antes de virar caminho local.
 */
import { posix } from 'node:path'
import { TRANSFER_LIMITS } from '@shared/transfer'
import { TransferError } from './errors'

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/

/** Normaliza um caminho remoto: barras "/", sem "." nem "..", absoluto, sem barra no fim (exceto a raiz). */
export function normalizeRemotePath(input: string): string {
  if (typeof input !== 'string' || input.length === 0 || input.length > TRANSFER_LIMITS.path) throw new TransferError('remotePathInvalid')
  if (CONTROL.test(input) || input.includes('\\')) throw new TransferError('remotePathInvalid')
  const abs = input.startsWith('/') ? input : `/${input}`
  const normalized = posix.normalize(abs)
  // posix.normalize resolve "..": a raiz é o limite (não há como subir acima de "/").
  const out = normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized
  return out || '/'
}

/** Junta uma pasta remota e um nome (o nome precisa ser seguro). */
export function joinRemote(dir: string, name: string): string {
  if (!isSafeEntryName(name)) throw new TransferError('remotePathInvalid')
  const base = normalizeRemotePath(dir)
  return base === '/' ? `/${name}` : `${base}/${name}`
}

export const remoteParent = (path: string): string => posix.dirname(normalizeRemotePath(path))
export const remoteBaseName = (path: string): string => posix.basename(normalizeRemotePath(path))

/** O caminho fica dentro da raiz (ou é a própria raiz)? */
export function isInsideRemote(root: string, target: string): boolean {
  const r = normalizeRemotePath(root)
  const t = normalizeRemotePath(target)
  return r === '/' || t === r || t.startsWith(`${r}/`)
}

/** Nome de uma entrada vinda do servidor: um único componente, sem "." / ".." / barras / controles. */
export function isSafeEntryName(name: string): boolean {
  return typeof name === 'string' && name.length > 0 && name.length <= 255 && name !== '.' && name !== '..' && !/[/\\]/.test(name) && !CONTROL.test(name)
}

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\..*)?$/i

/** O nome pode virar arquivo local neste sistema? (No Windows há caracteres e nomes reservados.) */
export function isValidLocalName(name: string, platform: NodeJS.Platform = process.platform): boolean {
  if (!isSafeEntryName(name)) return false
  if (platform === 'win32') {
    if (/[<>:"|?*]/.test(name)) return false
    if (WINDOWS_RESERVED.test(name)) return false
    if (/[. ]$/.test(name)) return false
  }
  return true
}

/** Permissões Unix (números 0–7 por grupo) no formato "rwxr-xr-x". */
export function permissionsText(user: number, group: number, world: number): string {
  const part = (n: number): string => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`
  return part(user) + part(group) + part(world)
}
