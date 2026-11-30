// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: regras puras do protocolo `mea-preview` (sem Electron), testadas sozinhas.
 * - Endereço do documento: caminho relativo do arquivo a partir da raiz permitida, para os recursos relativos
 *   (`css/a.css`, `../img/b.png`) resolverem dentro dela.
 * - Recursos: só dentro da raiz, sem `..`, sem nomes ocultos (`.git`, `.env`), sem `:` (fluxo alternativo do
 *   NTFS), sem NUL e só tipos da lista (CSS, imagens, fontes, mídia, texto).
 * - CSP do documento por modo: seguro sem scripts; interativo com scripts do próprio preview; nunca rede de dados.
 */
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { HTML_PREVIEW_SCHEME, type HtmlPreviewMode } from '@shared/htmlPreview'

/** Nome usado para o documento quando ele ainda não tem caminho (sem raiz: nenhum recurso local). */
export const UNSAVED_DOC_NAME = 'index.html'

/** Tipos servidos pelo preview. Executáveis, scripts do sistema e arquivos desconhecidos ficam de fora. */
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.vtt': 'text/vtt; charset=utf-8'
}

export const mimeFor = (path: string): string | null => MIME[extname(path).toLowerCase()] ?? null

/** Scripts só são servidos no modo interativo. */
export const isScript = (path: string): boolean => ['.js', '.mjs'].includes(extname(path).toLowerCase())

/** Caminho relativo (POSIX) do documento dentro da raiz; fora dela ou sem raiz, só o nome. */
export function documentRelPath(root: string | null, docPath: string | null): string {
  if (!docPath) return UNSAVED_DOC_NAME
  const name = docPath.split(/[\\/]/).pop() || UNSAVED_DOC_NAME
  if (!root) return name
  const rel = relative(root, docPath)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return name
  return rel.split(sep).join('/')
}

/** Endereço do documento no protocolo (cada segmento codificado). */
export const documentUrl = (sessionId: string, relPath: string, revision: number): string =>
  `${HTML_PREVIEW_SCHEME}://${sessionId}/${relPath.split('/').map(encodeURIComponent).join('/')}?r=${revision}`

export type PreviewTarget =
  | { kind: 'document' }
  | { kind: 'file'; path: string; relPath: string }
  | { kind: 'denied'; reason: 'badUrl' | 'unknownSession' | 'noRoot' | 'forbidden' | 'type' }

/**
 * Decide o que um pedido ao protocolo pode receber. `root` é a raiz permitida (ou null); o conferimento de links
 * simbólicos (destino real dentro da raiz real) fica com quem serve o arquivo.
 */
export function resolveTarget(rawUrl: string, sessionId: string, docRelPath: string, root: string | null): PreviewTarget {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return { kind: 'denied', reason: 'badUrl' }
  }
  if (url.protocol !== `${HTML_PREVIEW_SCHEME}:`) return { kind: 'denied', reason: 'badUrl' }
  if (url.hostname !== sessionId) return { kind: 'denied', reason: 'unknownSession' }
  const segments: string[] = []
  for (const raw of url.pathname.split('/')) {
    if (raw === '') continue
    let seg: string
    try {
      seg = decodeURIComponent(raw)
    } catch {
      return { kind: 'denied', reason: 'badUrl' }
    }
    // Separadores codificados, NUL, `:` (fluxo alternativo do NTFS / unidade), `..` e nomes ocultos.
    if (seg === '.' || seg === '..' || seg.startsWith('.') || /[\\/:\0]/.test(seg) || seg.length > 255) {
      return { kind: 'denied', reason: 'forbidden' }
    }
    segments.push(seg)
  }
  const relPath = segments.join('/')
  if (relPath === docRelPath) return { kind: 'document' }
  if (!root) return { kind: 'denied', reason: 'noRoot' }
  if (segments.length === 0) return { kind: 'denied', reason: 'forbidden' }
  const abs = resolve(join(root, ...segments))
  const rel = relative(resolve(root), abs)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return { kind: 'denied', reason: 'forbidden' }
  if (!mimeFor(abs)) return { kind: 'denied', reason: 'type' }
  return { kind: 'file', path: abs, relPath }
}

/** Content-Security-Policy do documento e dos recursos do preview. */
export function previewCsp(mode: HtmlPreviewMode, allowRemote: boolean): string {
  const self = `${HTML_PREVIEW_SCHEME}:`
  const remote = allowRemote ? ' https:' : ''
  const directives = [
    "default-src 'none'",
    `img-src ${self} data: blob:${remote}`,
    `style-src ${self} 'unsafe-inline'${remote}`,
    `font-src ${self} data:${remote}`,
    `media-src ${self} data: blob:${remote}`,
    mode === 'interactive' ? `script-src ${self} 'unsafe-inline'` : "script-src 'none'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "manifest-src 'none'"
  ]
  return directives.join('; ')
}
