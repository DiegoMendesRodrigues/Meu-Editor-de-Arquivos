// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: sessões de preview e o protocolo `mea-preview`.
 *
 * Cada sessão tem um id opaco (UUID) e pertence à janela que a abriu; fecha quando a janela fecha ou recarrega.
 * O HTML do documento fica só na memória do Main e é servido como o próprio documento; os recursos relativos vêm do
 * disco, só dentro da raiz permitida (pasta aberta que contém o arquivo ou, sem ela, a pasta do arquivo), conferindo
 * o destino real dos links simbólicos. Toda resposta leva CSP restrita, `nosniff` e `no-store`.
 */
import { randomUUID } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { protocol, session as electronSession, type WebContents } from 'electron'
import log from 'electron-log/main'
import {
  HTML_PREVIEW_LIMITS,
  HTML_PREVIEW_SCHEME,
  type HtmlPreviewIssues,
  type HtmlPreviewMode,
  type HtmlPreviewSession,
  type HtmlPreviewUpdateResult
} from '@shared/htmlPreview'
import { assertAuthorized, authorizedRootOf, isInside, real } from '../ipc/access'
import { documentRelPath, documentUrl, isScript, mimeFor, previewCsp, resolveTarget } from './resolver'

interface PreviewSession {
  id: string
  owner: WebContents
  root: string | null
  docRel: string
  html: string
  revision: number
  mode: HtmlPreviewMode
  allowRemote: boolean
  missing: Set<string>
  blocked: Set<string>
}

const MAX_ISSUES = 50
const sessions = new Map<string, PreviewSession>()

export class PreviewError extends Error {
  constructor(public readonly code: 'tooLarge' | 'notAuthorized' | 'unknownSession') {
    super(code)
  }
}

const watched = new WeakSet<WebContents>()

/** A janela fechou ou recarregou: as sessões dela deixam de existir (e as URLs param de responder). */
function watchOwner(owner: WebContents): void {
  if (watched.has(owner)) return
  watched.add(owner)
  const closeOwned = (): void => {
    for (const [id, s] of sessions) if (s.owner === owner) sessions.delete(id)
  }
  owner.once('destroyed', closeOwned)
  owner.on('did-start-navigation', (details) => {
    if (details.isMainFrame && !details.isSameDocument) closeOwned()
  })
}

function owned(owner: WebContents, id: string): PreviewSession {
  const s = sessions.get(id)
  if (!s || s.owner !== owner) throw new PreviewError('unknownSession')
  return s
}

export async function openSession(owner: WebContents, path: string | null): Promise<HtmlPreviewSession> {
  let root: string | null = null
  if (path) {
    let abs: string
    try {
      abs = await assertAuthorized(path)
    } catch {
      throw new PreviewError('notAuthorized')
    }
    root = (await authorizedRootOf(abs)) ?? dirname(abs)
    path = abs
  }
  const mine = [...sessions.values()].filter((s) => s.owner === owner)
  // Limite por janela: a sessão mais antiga dá lugar à nova.
  if (mine.length >= HTML_PREVIEW_LIMITS.sessions) sessions.delete(mine[0]!.id)
  const id = randomUUID()
  sessions.set(id, {
    id,
    owner,
    root,
    docRel: documentRelPath(root, path),
    html: '',
    revision: -1,
    mode: 'safe',
    allowRemote: false,
    missing: new Set(),
    blocked: new Set()
  })
  watchOwner(owner)
  return { sessionId: id, rootLabel: root }
}

export function updateSession(
  owner: WebContents,
  input: { sessionId: string; revision: number; html: string; mode: HtmlPreviewMode; allowRemote: boolean }
): HtmlPreviewUpdateResult {
  const s = owned(owner, input.sessionId)
  if (input.html.length > HTML_PREVIEW_LIMITS.documentChars) throw new PreviewError('tooLarge')
  // Resposta assíncrona mais velha que a última aplicada: descarta.
  if (input.revision <= s.revision) return { url: documentUrl(s.id, s.docRel, s.revision), applied: false }
  s.revision = input.revision
  s.html = input.html
  s.mode = input.mode
  s.allowRemote = input.allowRemote
  s.missing.clear()
  s.blocked.clear()
  return { url: documentUrl(s.id, s.docRel, s.revision), applied: true }
}

export function sessionIssues(owner: WebContents, id: string): HtmlPreviewIssues {
  const s = owned(owner, id)
  return { missing: [...s.missing], blocked: [...s.blocked] }
}

export function closeSession(owner: WebContents, id: string): void {
  const s = sessions.get(id)
  if (s && s.owner === owner) sessions.delete(id)
}

/** Navegação de um subquadro para dentro de uma sessão existente (links do próprio preview). */
export function isPreviewUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl)
    return url.protocol === `${HTML_PREVIEW_SCHEME}:` && sessions.has(url.hostname)
  } catch {
    return false
  }
}

const note = (set: Set<string>, value: string): void => {
  if (set.size < MAX_ISSUES) set.add(value)
}

function headers(s: PreviewSession, contentType: string): Record<string, string> {
  return {
    'content-type': contentType,
    'content-security-policy': previewCsp(s.mode, s.allowRemote),
    'x-content-type-options': 'nosniff',
    'cache-control': 'no-store',
    'referrer-policy': 'no-referrer',
    'cross-origin-resource-policy': 'same-origin'
  }
}

const empty = (status: number): Response => new Response(null, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })

/** Atende um pedido ao protocolo `mea-preview`. Exportada para os testes. */
export async function handlePreviewRequest(request: Request): Promise<Response> {
  let host = ''
  try {
    host = new URL(request.url).hostname
  } catch {
    return empty(400)
  }
  const s = sessions.get(host)
  if (!s) return empty(404)
  if (request.method !== 'GET' && request.method !== 'HEAD') return empty(405)
  const target = resolveTarget(request.url, s.id, s.docRel, s.root)
  if (target.kind === 'document') return new Response(s.html, { status: 200, headers: headers(s, 'text/html; charset=utf-8') })
  if (target.kind === 'denied') {
    let rel = ''
    try {
      rel = decodeURIComponent(new URL(request.url).pathname).slice(0, 300)
    } catch {
      /* endereço malformado */
    }
    if (target.reason === 'noRoot') note(s.missing, rel)
    else note(s.blocked, rel)
    return empty(target.reason === 'noRoot' ? 404 : 403)
  }
  if (isScript(target.path) && s.mode !== 'interactive') {
    note(s.blocked, target.relPath)
    return empty(403)
  }
  try {
    // Link simbólico dentro da raiz que aponta para fora dela: recusado.
    const [realRoot, realFile] = await Promise.all([real(s.root!), real(target.path)])
    if (!isInside(realRoot, realFile)) {
      note(s.blocked, target.relPath)
      return empty(403)
    }
    const info = await stat(realFile)
    if (!info.isFile()) {
      note(s.missing, target.relPath)
      return empty(404)
    }
    if (info.size > HTML_PREVIEW_LIMITS.resourceBytes) {
      note(s.blocked, target.relPath)
      return empty(413)
    }
    const body = await readFile(realFile)
    return new Response(request.method === 'HEAD' ? null : body, { status: 200, headers: headers(s, mimeFor(target.path)!) })
  } catch {
    note(s.missing, target.relPath)
    return empty(404)
  }
}

/** Antes do `ready`: o esquema é seguro e padrão (URLs relativas funcionam), sem fetch, CORS nem service worker. */
export function registerPreviewScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: HTML_PREVIEW_SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: false, corsEnabled: false, allowServiceWorkers: false, bypassCSP: false, stream: false }
    }
  ])
}

/** Depois do `ready`: atende o protocolo e cancela downloads que partam do preview. */
export function installPreviewProtocol(): void {
  protocol.handle(HTML_PREVIEW_SCHEME, (request) =>
    handlePreviewRequest(request).catch((err: unknown) => {
      log.warn('Exibir HTML: falha ao atender pedido', err instanceof Error ? err.message : err)
      return empty(500)
    })
  )
  electronSession.defaultSession.on('will-download', (event, item) => {
    if (item.getURL().startsWith(`${HTML_PREVIEW_SCHEME}:`)) event.preventDefault()
  })
}

/** Só para os testes. */
export function resetPreviewSessions(): void {
  sessions.clear()
}
